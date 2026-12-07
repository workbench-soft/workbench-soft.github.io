import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const compiled = await build({
  entryPoints: [fileURLToPath(new URL('../worker/generation-render.ts', import.meta.url))],
  bundle: true,
  write: false,
  platform: 'neutral',
  format: 'esm',
});
const { generationRenderer } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
);

test('checkpoint replay preserves offset rectangle rows, masked overlaps, and the immutable original', async () => {
  const assets = {},
    objects = new Map();
  function asset(bytes, width, height, kind = 'rgba') {
    const hash = createHash('sha256').update(bytes).digest();
    const id = hash.toString('hex');
    assets[id] = { bytes: bytes.length, width, height, kind };
    objects.set('room/assets/' + id, {
      size: bytes.length,
      customMetadata: { sha256: id, width: String(width), height: String(height), kind },
      checksums: { sha256: hash },
      arrayBuffer: async () => bytes.buffer,
    });
    return id;
  }
  const base = Uint8Array.from({ length: 5 * 4 * 4 }, (_, i) => i + 20);
  const unmasked = Uint8Array.from({ length: 3 * 2 * 4 }, (_, i) => 255 - i);
  const masked = Uint8Array.from([217, 128, 254, 129, 202, 141, 133, 0, 252, 17, 159, 224, 244, 161, 128, 199]);
  const original = asset(base, 5, 4);
  const operations = [
    { kind: 'result', layerId: 'a', asset: asset(unmasked, 3, 2), rect: { x: 1, y: 1, w: 3, h: 2 } },
    {
      kind: 'result',
      layerId: 'a',
      asset: asset(masked, 2, 2),
      rect: { x: 2, y: 1, w: 2, h: 2 },
      mask: asset(Uint8Array.of(0, 255, 255, 0), 2, 2, 'mask'),
    },
  ];
  const renderer = generationRenderer({
    required: () => ({ room: 'room', assets }),
    env: { PAINT_ASSETS: { get: async (key) => objects.get(key) } },
  });
  const schema = { header: { width: 5, height: 4 }, layers: [{ id: 'a', asset: original }], operations };
  const expected = base.slice();
  expected.set(unmasked.slice(0, 12), 24);
  expected.set(unmasked.slice(12), 44);
  expected.set(masked.slice(4, 8), 32);
  expected.set(masked.slice(8, 12), 48);
  assert.deepEqual(await renderer.render(schema, 'a'), expected);
  assert.deepEqual(await renderer.bytes(original), base);
});
