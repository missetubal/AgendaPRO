import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  collectCoverageFrom: [
    'src/utils/agendamento.helpers.ts',
    'src/utils/planos.ts',
    'src/modules/agendamento/agendamento.service.ts',
    '!src/**/__tests__/**',
  ],
  coveragePathIgnorePatterns: ['/node_modules/'],
  coverageThreshold: {
    global: {
      branches: 0,
      functions: 0,
      lines: 0,
      statements: 0,
    },
    'src/utils/agendamento.helpers.ts': {
      branches: 70,
      functions: 55,
      lines: 75,
      statements: 75,
    },
    'src/utils/planos.ts': {
      branches: 70,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    'src/modules/agendamento/agendamento.service.ts': {
      branches: 15,
      functions: 10,
      lines: 15,
      statements: 15,
    },
  },
};

export default config;
