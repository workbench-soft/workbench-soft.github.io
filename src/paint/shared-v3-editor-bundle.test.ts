import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { buildPaintEngine } from '../../scripts/build-paint-engine.mjs';
import { buildPaintV3Editor, v3EditorOutput } from '../../scripts/build-paint-shared-v3-editor.mjs';

it('ships the exact optional v3 editor module outside local editor startup', async () => {
  const [editor, v3] = await Promise.all([buildPaintEngine(), buildPaintV3Editor()]);
  expect(await readFile(v3EditorOutput, 'utf8')).toBe(v3.code);
  expect(v3.imports).toEqual([]);
  for (const path of [
    'src/paint/engine/shared-v3-editor-entry.ts',
    'src/paint/engine/shared-source-versioned.ts',
    'src/paint/engine/shared-source-v3.ts',
    'src/paint/engine/share-source.ts',
    'src/paint/engine/shared-editor-attachment-v3.ts',
    'src/paint/engine/shared-v3-correction-metadata.ts',
    'src/paint/engine/shared-editor-surface-v3.ts',
    'src/paint/engine/shared-v3-raster-gestures.ts',
    'src/paint/engine/shared-v3-liquify.ts',
    'src/paint/engine/color-correction-shared-composition.ts',
  ]) {
    expect(v3.inputs).toContain(path);
    expect(editor.inputs).not.toContain(path);
  }
  expect(v3.inputs.some((path) => /(?:^|\/)yjs(?:\/|@)/.test(path))).toBe(false);
  expect(v3.inputs).not.toContain('src/paint/engine/liquify-shared-preview.ts');
  expect(gzipSync(v3.code).byteLength).toBeLessThan(12_000);
});
