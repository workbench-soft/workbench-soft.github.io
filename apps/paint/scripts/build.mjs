import { build } from 'esbuild';
await build({
  entryPoints: ['worker/index.ts'],
  outfile: 'dist/worker.mjs',
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2023',
  external: ['cloudflare:workers'],
  conditions: ['workerd', 'worker', 'browser'],
  sourcemap: true,
});
