const {
  coverageRuntimes,
  verifyCoverageReports,
  writeCoverageOutput
} = require('./verify-coverage-reports-ci.cjs');

function verifySSRCoverage(directory, mode) {
  const expected = coverageRuntimes(mode)
    .map(react => `server-coverage-${react}`)
    .sort();
  return verifyCoverageReports(directory, expected, {
    description: 'Coverage must contain exactly one SSR report for each React runtime.',
    requireExecution: true
  });
}

module.exports = { verifySSRCoverage };

if (require.main === module) {
  writeCoverageOutput(verifySSRCoverage(process.argv[2], process.argv[3]));
}
