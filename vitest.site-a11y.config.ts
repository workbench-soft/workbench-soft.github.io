import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['a11y/site/**/*.test.ts'],
    setupFiles: ['a11y/site/setup.ts'],
    environment: 'node',
    maxWorkers: 1,
    retry: 0,
    testTimeout: 600_000,
    hookTimeout: 30_000,
  },
});
