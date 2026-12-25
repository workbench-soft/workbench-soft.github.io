import { defineConfig } from 'vitest/config';
import { locales } from '../../src/i18n/locales.ts';

// Each language runs in each theme, so a new language gets its audit without a test edit.
const projects = locales.flatMap((lang) =>
  (['light', 'dark'] as const).map((theme) => ({
    test: {
      name: `${lang} ${theme}`,
      include: ['a11y/**/*.test.ts'],
      setupFiles: ['a11y/setup.ts'],
      environment: 'node' as const,
      provide: { lang, theme },
      retry: 0,
      testTimeout: 90_000,
      hookTimeout: 30_000,
    },
  })),
);

export default defineConfig({ test: { maxWorkers: 2, projects } });
