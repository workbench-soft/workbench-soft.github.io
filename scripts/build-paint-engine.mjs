import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncPaintCorrectionRenderer } from './build-paint-correction-renderer.mjs';
import { syncPaintV3Editor } from './build-paint-shared-v3-editor.mjs';
import { syncPaintUpscaleWorker } from './build-paint-upscale-worker.mjs';
import { unusedIdbFeatures } from './paint-engine-idb-plugin.mjs';
import { paintEngineModules } from './paint-engine-modules.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export const engineOutput = new URL('../public/paint/editor-engine.js', import.meta.url);

const generatedModules = resolve(root, 'public/paint/modules');
const canonicalModules = new Set(paintEngineModules);

/** @type {import('esbuild').Plugin} */
const canonicalPaintModules = {
  name: 'paint-canonical-modules',
  setup(builder) {
    builder.onResolve({ filter: /\.js$/ }, (args) => {
      const path = resolve(args.resolveDir, args.path);
      const name = basename(path, '.js');
      if (dirname(path) !== generatedModules || !canonicalModules.has(name)) return;
      // Standalone JS remains available to the browser; the bundled editor uses
      // exactly one canonical implementation, including module-scoped state.
      return { path: resolve(root, 'src/paint/engine', name + '.ts') };
    });
  },
};

/** @param {{plugins?: import('esbuild').Plugin[]}} options */
export async function buildPaintEngine({ plugins = [] } = {}) {
  const result = await build({
    absWorkingDir: root,
    entryPoints: ['src/paint/editor/index.ts'],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    legalComments: 'eof',
    write: false,
    metafile: true,
    plugins: [...plugins, canonicalPaintModules, unusedIdbFeatures],
  });
  const code = '// Generated from src/paint/editor/index.ts. Run pnpm paint:engine.\n' + result.outputFiles[0].text;
  const imports = Object.values(result.metafile.outputs).flatMap((output) => output.imports);
  const contributingInputs = Object.values(result.metafile.outputs).flatMap((output) =>
    Object.entries(output.inputs)
      .filter(([, contribution]) => contribution.bytesInOutput > 0)
      .map(([path]) => path),
  );
  return { code, inputs: Object.keys(result.metafile.inputs), contributingInputs, imports };
}

if (import.meta.main) {
  const { code } = await buildPaintEngine();
  await writeFile(engineOutput, code);
  await syncPaintUpscaleWorker();
  await syncPaintCorrectionRenderer();
  await syncPaintV3Editor();
}
