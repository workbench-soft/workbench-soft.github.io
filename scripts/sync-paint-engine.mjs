import { readFile, writeFile } from 'node:fs/promises';
import ts from 'typescript';

for (const module of [
  'unsaved-project-guard',
  'autosave-checkpoint',
  'autosave-record',
  'autosave-controller',
  'history',
  'gesture-queue',
  'axis-hover',
  'gesture-modifiers',
  'layer-stack',
  'layer-transform',
  'transform-geometry',
  'document-model',
  'project-layer-decoder',
  'project-snapshot',
  'raster-surface',
  'recovery-encoder',
  'recovery-pixel-budget',
  'recovery-drafts',
  'raster-transform-source',
  'raster-transform',
  'inpaint-mask',
  'inpaint-crop',
  'dirty-region',
  'pixel-blending',
  'pixel-bounds',
  'selection-mask',
  'transform-region',
  'selection-resize',
  'keyboard-transform',
  'import-geometry',
  'export-image',
  'clone-stamp',
  'drawing-paths',
  'layer-compositor',
  'stroke-compositor',
  'viewport-geometry',
  'viewport-motion',
  'brush-feather',
  'stroke-pressure',
  'pointer-input',
  'smart-worker-dispatch',
  'neural-upscale-worker',
  'repair-worker',
  'project-validation',
  'recovery-transaction',
]) {
  const path = `src/paint/engine/${module}.ts`;
  const source = new URL('../' + path, import.meta.url);
  const target = new URL(`../public/paint/modules/${module}.js`, import.meta.url);
  const { outputText } = ts.transpileModule(await readFile(source, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true },
  });
  await writeFile(target, `// Generated from ${path}. Do not edit directly.\n` + outputText);
}
