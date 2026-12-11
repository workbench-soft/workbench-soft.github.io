import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  tsconfig: './tsconfig.json',
  // A test whose loop runs zero times passes without checking anything; fail it instead.
  test: { setupFiles: ['./vitest.setup.ts'], expect: { requireAssertions: true } },
});
