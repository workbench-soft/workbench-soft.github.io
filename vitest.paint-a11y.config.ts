import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['a11y/paint/**/*.test.ts'],
    setupFiles: ['a11y/paint/setup.ts'],
    environment: 'node',
    maxWorkers: 1,
    retry: 0,
    testTimeout: 180_000,
    hookTimeout: 30_000,
  },
});
