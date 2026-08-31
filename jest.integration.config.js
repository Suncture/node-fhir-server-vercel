/** @type {import('jest').Config} */
module.exports = {
  verbose: true,
  testEnvironment: 'node',
  testTimeout: 120000,
  testMatch: ['**/tests/integration/**/*.integration.test.js'],
  collectCoverage: false,
};
