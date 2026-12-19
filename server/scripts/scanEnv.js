
const fs = require('fs');
const dotenv = require('dotenv');

const { runSecurityScan } = require('../services/scanService');

const filePath = process.argv[2];

if (!filePath) {
  console.error('Usage: node scripts/scanEnv.js path/to/.env');
  process.exit(1);
}

if (!fs.existsSync(filePath)) {
  console.error('Environment file not found.');
  process.exit(1);
}

try {
  const content = fs.readFileSync(filePath, 'utf8');

  if (content.includes('\0')) {
    throw new Error('Invalid environment file.');
  }

  const variables = dotenv.parse(content);

  const result = runSecurityScan(
    variables,
    process.env.NODE_ENV === 'production'
      ? 'Production'
      : 'Development'
  );

  console.log('\n========== CONFIGGUARD SCAN ==========\n');
  console.log(`Security Score: ${result.score}/100`);
  console.log(`Status: ${result.status}`);
  console.log(`Total Issues: ${result.totalIssues}`);

  result.issues.forEach((issue, index) => {
    console.log(`\n${index + 1}. ${issue.type}`);
    console.log(`Severity: ${issue.severity}`);
    console.log(`Key: ${issue.key}`);
    console.log(`Message: ${issue.message}`);
    console.log(`Recommendation: ${issue.recommendation}`);
  });

  console.log('\n======================================\n');

  // Fail CI when a critical issue exists.
  if (result.issues.some(issue => issue.severity === 'Critical')) {
    process.exit(1);
  }

} catch (error) {
  console.error('Scan failed:', error.message);
  process.exit(1);
}
