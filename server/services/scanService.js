
const crypto = require("crypto");

const REQUIRED_KEYS = [
  "DATABASE_URL",
  "JWT_SECRET",
  "API_KEY"
];

const SEVERITY_POINTS = {
  Low: 5,
  Medium: 10,
  High: 15,
  Critical: 25
};

const PLACEHOLDER_WORDS = [
  "change_me",
  "changeme",
  "replace_me",
  "replace_with",
  "your_secret",
  "your_api_key",
  "example",
  "demo",
  "test",
  "password",
  "placeholder",
  "default"
];

const normalize = value => String(value ?? "").trim();

const isEnabled = value =>
  ["TRUE", "1", "YES", "ON"].includes(
    normalize(value).toUpperCase()
  );

const isPlaceholder = value => {
  const normalized = normalize(value).toLowerCase();

  if (!normalized) return false;

  return PLACEHOLDER_WORDS.some(word =>
    normalized.includes(word)
  );
};

const calculateEntropy = value => {
  const text = normalize(value);

  if (!text) return 0;

  const counts = {};

  for (const character of text) {
    counts[character] = (counts[character] || 0) + 1;
  }

  let entropy = 0;

  for (const count of Object.values(counts)) {
    const probability = count / text.length;
    entropy -= probability * Math.log2(probability);
  }

  return entropy * text.length;
};

const hasWeakJwtSecret = value => {
  const secret = normalize(value);

  if (!secret) return false;

  return (
    secret.length < 32 ||
    calculateEntropy(secret) < 100 ||
    isPlaceholder(secret)
  );
};

const addIssue = (issues, type, severity, key, message, recommendation) => {
  issues.push({
    type,
    severity,
    key,
    message,
    recommendation
  });
};

const calculateScore = issues => {
  const counted = new Set();
  let deductions = 0;

  issues.forEach(issue => {
    const key = String(issue.key || "").toUpperCase();

    // Avoid counting the same weak JWT twice.
    if (
      issue.type === "PLACEHOLDER_CREDENTIAL" &&
      issues.some(other =>
        other.type === "WEAK_JWT_SECRET" &&
        String(other.key || "").toUpperCase() === key
      )
    ) {
      return;
    }

    const identity = `${issue.type}:${key}`;

    if (counted.has(identity)) return;

    counted.add(identity);

    deductions += SEVERITY_POINTS[issue.severity] || 0;
  });

  const score = Math.max(0, 100 - deductions);

  const hasCritical = issues.some(
    issue => issue.severity === "Critical"
  );

  let status = "Secure";

  if (hasCritical || score < 60) {
    status = "Critical";
  } else if (score < 85 || issues.length > 0) {
    status = "Warning";
  }

  return {
    score,
    totalIssues: issues.length,
    status,
    issues
  };
};

const runSecurityScan = (
  values = {},
  environment = "Development",
  customRequiredKeys = []
) => {
  const issues = [];

  const normalizedValues = {};

  Object.entries(values).forEach(([key, value]) => {
    normalizedValues[key.trim().toUpperCase()] = normalize(value);
  });

  const requiredKeys = [
    ...new Set([
      ...REQUIRED_KEYS,
      ...customRequiredKeys.map(key => key.trim().toUpperCase())
    ])
  ];

  // 1. Missing and empty required variables
  requiredKeys.forEach(key => {
    if (
      !Object.prototype.hasOwnProperty.call(normalizedValues, key) ||
      !normalizedValues[key]
    ) {
      addIssue(
        issues,
        "MISSING_REQUIRED_KEY",
        "High",
        key,
        `${key} is missing or empty.`,
        "Add the required environment variable with a valid value."
      );
    }
  });

  // 2. Weak JWT secrets
  Object.entries(normalizedValues).forEach(([key, value]) => {
    if (
      (key.includes("JWT_SECRET") || key.includes("JWT_KEY")) &&
      value &&
      hasWeakJwtSecret(value)
    ) {
      addIssue(
        issues,
        "WEAK_JWT_SECRET",
        "Critical",
        key,
        `${key} appears weak or predictable.`,
        "Generate a cryptographically random secret of at least 32 bytes and store it securely."
      );
    }
  });

  // 3. Placeholder credentials
  Object.entries(normalizedValues).forEach(([key, value]) => {
    if (!value) return;

    if (
      /API_KEY|ACCESS_KEY|SECRET|TOKEN|PASSWORD|PRIVATE_KEY/.test(key) &&
      isPlaceholder(value)
    ) {
      addIssue(
        issues,
        "PLACEHOLDER_CREDENTIAL",
        "High",
        key,
        `${key} contains a placeholder or predictable credential.`,
        "Replace the placeholder with a unique, securely generated credential."
      );
    }
  });

  // 4. Known API token formats
  const tokenPatterns = [
    {
      name: "GitHub",
      regex: /gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/
    },
    {
      name: "AWS",
      regex: /AKIA[0-9A-Z]{16}/
    },
    {
      name: "Google",
      regex: /AIza[0-9A-Za-z_-]{30,}/
    },
    {
      name: "Slack",
      regex: /xox[baprs]-[A-Za-z0-9-]{10,}/
    },
    {
      name: "Stripe",
      regex: /sk_live_[A-Za-z0-9]{10,}/
    }
  ];

  Object.entries(normalizedValues).forEach(([key, value]) => {
    if (!value) return;

    tokenPatterns.forEach(pattern => {
      if (pattern.regex.test(value)) {
        addIssue(
          issues,
          "POTENTIAL_EXPOSED_CREDENTIAL",
          "Critical",
          key,
          `${key} matches a known ${pattern.name} credential format.`,
          "Verify the credential, rotate it if exposed, and use a secure secret manager."
        );
      }
    });
  });

  // 5. Debug mode
  Object.entries(normalizedValues).forEach(([key, value]) => {
    if (key === "DEBUG" && isEnabled(value)) {
      addIssue(
        issues,
        "DEBUG_ENABLED",
        "Medium",
        key,
        "DEBUG appears to be enabled.",
        "Disable debug mode before deploying a production application."
      );
    }
  });

  // 6. CORS configuration
  const corsKeys = [
    "CORS_ORIGIN",
    "CORS_ORIGINS",
    "ALLOWED_ORIGINS",
    "CLIENT_URL"
  ];

  corsKeys.forEach(key => {
    const value = normalizedValues[key];

    if (!value) return;

    if (value === "*") {
      addIssue(
        issues,
        "WILDCARD_CORS",
        "High",
        key,
        "CORS allows requests from any origin.",
        "Restrict allowed origins to trusted application domains."
      );
    }

    if (
      environment === "Production" &&
      value.split(",").some(origin =>
        origin.trim().toLowerCase().startsWith("http://")
      )
    ) {
      addIssue(
        issues,
        "INSECURE_CORS",
        "High",
        key,
        "A production CORS origin uses HTTP.",
        "Use HTTPS origins in production."
      );
    }
  });

  // 7. Production environment check
  if (
    environment === "Production" &&
    normalizedValues.NODE_ENV &&
    normalizedValues.NODE_ENV.toLowerCase() !== "production"
  ) {
    addIssue(
      issues,
      "ENVIRONMENT_MISMATCH",
      "Medium",
      "NODE_ENV",
      "NODE_ENV does not match the Production environment.",
      "Set NODE_ENV=production for production deployment."
    );
  }

  return calculateScore(issues);
};

// Scan saved configuration metadata.
const scanConfiguration = (
  configuration,
  customRequiredKeys = []
) => {
  const variables = configuration.variables || [];
  const values = {};

  const issues = [];

  variables.forEach(variable => {
    const key = normalize(variable.key).toUpperCase();

    if (!key) return;

    values[key] = variable.isSet ? "CONFIGURED" : "";
  });

  const result = runSecurityScan(
    values,
    configuration.environment,
    customRequiredKeys
  );

  // Detect duplicate entries in the saved variable array.
  const counts = {};

  variables.forEach(variable => {
    const key = normalize(variable.key).toUpperCase();
    if (!key) return;

    counts[key] = (counts[key] || 0) + 1;
  });

  Object.entries(counts).forEach(([key, count]) => {
    if (count > 1) {
      addIssue(
        issues,
        "DUPLICATE_KEY",
        "Medium",
        key,
        `${key} appears ${count} times.`,
        "Remove duplicate environment variable entries."
      );
    }
  });

  return calculateScore([
    ...result.issues,
    ...issues
  ]);
};

module.exports = scanConfiguration;
module.exports.runSecurityScan = runSecurityScan;
module.exports.calculateScore = calculateScore;
