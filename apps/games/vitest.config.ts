import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  tsconfig: './tsconfig.json',
  test: { setupFiles: ['./vitest.setup.ts'], exclude: [...configDefaults.exclude, 'a11y/**'] },
});
