import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { buildPaintEngine } from '../../scripts/build-paint-engine.mjs';
import {
  buildPaintCorrectionRenderer,
  correctionRendererOutput,
} from '../../scripts/build-paint-correction-renderer.mjs';

it('ships the optional correction renderer as one bounded local module, outside the startup bundle', async () => {
  const [editor, renderer] = await Promise.all([buildPaintEngine(), buildPaintCorrectionRenderer()]);
  expect(await readFile(correctionRendererOutput, 'utf8')).toBe(renderer.code);
  expect(renderer.imports).toEqual([]);
  expect(renderer.inputs).toContain('src/paint/engine/color-correction-raster.ts');
  expect(renderer.inputs).toContain('src/paint/engine/color-correction-advanced-render.ts');
  expect(renderer.inputs).toContain('src/paint/engine/color-correction-mask-preview.ts');
  expect(renderer.inputs).toContain('src/paint/engine/color-correction-selection-capture.ts');
  expect(renderer.inputs).toContain('src/paint/engine/color-correction-stack-ops.ts');
  expect(editor.inputs).not.toContain('src/paint/engine/color-correction-stack-ops.ts');
  expect(renderer.inputs).toContain('src/paint/engine/color-correction-display-prep.ts');
  expect(renderer.inputs).toContain('src/paint/engine/color-correction-composition-preview.ts');
  for (const name of ['layer-scopes', 'composition-scopes', 'scope-sessions', 'full-scope-session', 'scope-rows']) {
    const path = 'src/paint/engine/color-correction-' + name + '.ts';
    expect(renderer.inputs).toContain(path);
    expect(editor.inputs).not.toContain(path);
  }
  expect(editor.inputs).not.toContain('src/paint/engine/color-correction-composition-preview.ts');
  expect(editor.inputs).not.toContain('src/paint/engine/color-correction-display-prep.ts');
  expect(editor.inputs).not.toContain('src/paint/engine/color-correction-mask-preview.ts');
  expect(editor.inputs).not.toContain('src/paint/engine/color-correction-selection-capture.ts');
  expect(editor.inputs).not.toContain('src/paint/engine/color-correction-layer-render.ts');
  expect(editor.inputs).not.toContain('src/paint/engine/color-correction-raster.ts');
  expect(gzipSync(renderer.code).byteLength).toBeLessThan(12_000);
});
