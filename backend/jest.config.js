/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/modules/tax/taxEngine.service.ts',
    'src/modules/gamification/gamification.service.ts',
    'src/modules/content/content.service.ts',
    'src/modules/auth/auth.service.ts',
  ],
  verbose: true,
};
