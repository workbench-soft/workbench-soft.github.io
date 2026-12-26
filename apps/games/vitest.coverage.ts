import { defineConfig, mergeConfig } from 'vitest/config';
import { BRANCH_TARGET, CRITICAL_RULES } from './scripts/kinetic-critical-rules.ts';
import base from './vitest.config.ts';

// `mise run rules-coverage`: branch coverage of the critical rules, each group on its own,
// so a well tested group can't hide a weak one.
export default mergeConfig(
  base,
  defineConfig({
    test: {
      include: ['src/shared/**/*.test.ts', 'worker/**/*.test.ts'],
      coverage: {
        enabled: true,
        provider: 'v8',
        include: Object.values(CRITICAL_RULES).flat(),
        reporter: ['text-summary', 'json', 'json-summary'],
        thresholds: Object.fromEntries(
          Object.values(CRITICAL_RULES).map((files) => [`{${files.join(',')}}`, { branches: BRANCH_TARGET }]),
        ),
      },
    },
  }),
);
