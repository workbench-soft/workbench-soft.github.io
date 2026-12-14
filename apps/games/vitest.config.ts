import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  tsconfig: './tsconfig.json',
  test: { setupFiles: ['./vitest.setup.ts'], isolate: false },
});
