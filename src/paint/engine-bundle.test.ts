import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { buildPaintEngine, engineOutput } from '../../scripts/build-paint-engine.mjs';

it('ships the exact standalone editor bundle without a runtime import waterfall', async () => {
  const built = await buildPaintEngine();
  expect(await readFile(engineOutput, 'utf8')).toBe(built.code);
  expect(built.imports).toEqual([]);
  expect(
    built.inputs.filter((path) => /(?:^|\/)inpaint-(?:generation|transport|seam)\.[jt]s$/.test(path)),
  ).toEqual([]);
  // The editor shares blend constants; room and transport code must stay lazy.
  expect(built.inputs.filter((path) => /(?:^|\/)collaboration\//.test(path))).toEqual([
    'src/paint/collaboration/layer-metadata.ts',
  ]);
  expect(built.inputs.some((path) => /(?:^|\/)yjs(?:\/|@)/.test(path))).toBe(false);
  expect(gzipSync(built.code).byteLength).toBeLessThan(90_000);
});
