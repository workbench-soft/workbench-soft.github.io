import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const correctionRendererOutput = new URL('../public/paint/color-correction-renderer.js', import.meta.url);

export async function buildPaintCorrectionRenderer() {
  const result = await build({
    absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
    entryPoints: ['src/paint/engine/color-correction-renderer-entry.ts'],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    write: false,
    metafile: true,
  });
  const code =
    '// Generated from src/paint/engine/color-correction-renderer-entry.ts. Run pnpm paint:engine.\n' +
    result.outputFiles[0].text;
  const imports = Object.values(result.metafile.outputs).flatMap((output) => output.imports);
  return { code, inputs: Object.keys(result.metafile.inputs), imports };
}

export async function syncPaintCorrectionRenderer() {
  const { code } = await buildPaintCorrectionRenderer();
  await writeFile(correctionRendererOutput, code);
}

if (import.meta.main) await syncPaintCorrectionRenderer();
