import { defineConfig } from 'vitest/config';
import { matrix } from './a11y/matrix.ts';

export default defineConfig({
  test: {
    maxWorkers: 1,
    projects: matrix.map((profile) => ({
      test: {
        name: `${profile.colorScheme}-${profile.width}`,
        provide: { matrix: profile },
        include: ['a11y/**/*.test.ts'],
        globalSetup: ['a11y/global.ts'],
        setupFiles: ['a11y/setup.ts'],
        environment: 'node',
        maxWorkers: 1,
        testTimeout: 600_000,
        hookTimeout: 45_000,
        retry: 0,
      },
    })),
  },
});
