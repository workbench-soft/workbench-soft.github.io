// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { copyFile } from 'node:fs/promises';
import paintShell from './src/paint/build/shell-integration.mjs';

export default defineConfig({
  site: 'https://workbench-soft.com',
  srcDir: './src/paint/local-build',
  outDir: './dist-paint',
  integrations: [
    react(),
    paintShell(),
    {
      name: 'paint-local-drawing-core',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          await copyFile(
            new URL('./node_modules/@workbench-soft/drawing-core/index.js', import.meta.url),
            new URL('paint/drawing-core.js', dir),
          );
        },
      },
    },
  ],
});
