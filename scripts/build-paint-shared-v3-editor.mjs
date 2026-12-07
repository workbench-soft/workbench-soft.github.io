import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const v3EditorOutput = new URL('../public/paint/shared-v3-editor.js', import.meta.url);
export async function buildPaintV3Editor() {
  const result = await build({
    absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
    entryPoints: ['src/paint/engine/shared-v3-editor-entry.ts'],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    legalComments: 'eof',
    write: false,
    metafile: true,
  });
  const code =
    '// Generated from src/paint/engine/shared-v3-editor-entry.ts. Run pnpm paint:engine.\n' +
    result.outputFiles[0].text;
  return {
    code,
    inputs: Object.keys(result.metafile.inputs),
    imports: Object.values(result.metafile.outputs).flatMap((output) => output.imports),
  };
}
export async function syncPaintV3Editor() {
  await writeFile(v3EditorOutput, (await buildPaintV3Editor()).code);
}
