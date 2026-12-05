import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const upscaleWorkerOutput = new URL('../public/paint/upscale-worker.js', import.meta.url);

export async function buildPaintUpscaleWorker() {
  const result = await build({
    absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
    entryPoints: ['src/paint/engine/upscale-worker-entry.ts'],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    write: false,
    metafile: true,
  });
  const code =
    '// Generated from src/paint/engine/upscale-worker-entry.ts. Run pnpm paint:engine.\n' + result.outputFiles[0].text;
  const imports = Object.values(result.metafile.outputs).flatMap((output) => output.imports);
  return { code, inputs: Object.keys(result.metafile.inputs), imports };
}

export async function syncPaintUpscaleWorker() {
  const { code } = await buildPaintUpscaleWorker();
  await writeFile(upscaleWorkerOutput, code);
}

if (import.meta.main) await syncPaintUpscaleWorker();
