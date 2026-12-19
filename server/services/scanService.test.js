
const {
  runSecurityScan,
  calculateScore
} = require("./scanService");

describe("ConfigGuard security scanner", () => {
  test("detects missing required variables", () => {
    const result = runSecurityScan({});

    expect(result.issues.length).toBeGreaterThan(0);
    expect(result.status).not.toBe("Secure");
  });

  test("detects debug mode", () => {
    const result = runSecurityScan({
      DATABASE_URL: "mongodb://localhost/test",
      JWT_SECRET: "A".repeat(40),
      API_KEY: "random-value",
      DEBUG: "true"
    });

    expect(
      result.issues.some(issue => issue.type === "DEBUG_ENABLED")
    ).toBe(true);
  });

  test("does not double-count weak JWT placeholder", () => {
    const issues = [
      {
        type: "WEAK_JWT_SECRET",
        severity: "Critical",
        key: "JWT_SECRET"
      },
      {
        type: "PLACEHOLDER_CREDENTIAL",
        severity: "High",
        key: "JWT_SECRET"
      }
    ];

    const result = calculateScore(issues);

    expect(result.score).toBe(75);
    expect(result.totalIssues).toBe(2);
  });

  test("detects wildcard CORS", () => {
    const result = runSecurityScan({
      DATABASE_URL: "mongodb://localhost/test",
      JWT_SECRET: "A".repeat(40),
      API_KEY: "random-value",
      CORS_ORIGIN: "*"
    });

    expect(
      result.issues.some(issue => issue.type === "WILDCARD_CORS")
    ).toBe(true);
  });
});
