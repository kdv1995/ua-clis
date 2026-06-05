// Shared Jest preset for every platform package.
// Platform packages import "@ua-cli/core"; in tests we map that to core's
// TypeScript source so tests run without a prior build step.
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleFileExtensions: ['ts', 'js', 'json'],
  roots: ['<rootDir>/src'],
  testRegex: '.*\\.spec\\.ts$',
  moduleNameMapper: {
    '^@ua-cli/core$': '<rootDir>/../core/src/index.ts',
  },
  collectCoverageFrom: ['<rootDir>/src/**/*.ts', '!<rootDir>/src/main.ts'],
};
