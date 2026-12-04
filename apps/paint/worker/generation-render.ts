import type { PaintRoom } from './room';
import type { V2Schema } from './schema-v2';
import { assetKey, assetMatches } from './assets';
import { fail } from './errors';

// A checkpoint holds at most one 32 MB canvas plus a 48 MB immutable-asset LRU.
// It never allocates every visible layer or every historical original at once.
export function generationRenderer(room: PaintRoom) {
  const cache = new Map<string, Uint8Array>();
  let cached = 0,
    reads = 0;
  async function bytes(digest: string) {
    const hit = cache.get(digest);
    if (hit) {
      cache.delete(digest);
      cache.set(digest, hit);
      return hit;
    }
    const known = room.required().assets[digest];
    if (!known) fail(400, 'missing-or-mismatched-asset');
    while (cached + known.bytes > 48_000_000 && cache.size) {
      const key = cache.keys().next().value!;
      cached -= cache.get(key)!.length;
      cache.delete(key);
    }
    if (++reads > 900) fail(413, 'checkpoint-render-quota-export-required');
    const object = await room.env.PAINT_ASSETS.get(assetKey(room.required().room, digest));
    if (!object || !assetMatches(object, known, digest)) fail(503, 'asset-integrity');
    const result = new Uint8Array(await object.arrayBuffer());
    if (result.length !== known.bytes) fail(503, 'asset-integrity');
    cache.set(digest, result);
    cached += result.length;
    return result;
  }
  async function render(schema: V2Schema, layerId: string) {
    const layer = schema.layers.find((value) => value.id === layerId)!;
    const { width, height } = schema.header;
    let ops = schema.operations.filter((op) => op.layerId === layerId);
    const lastBase = ops.findLastIndex(
      (op) =>
        op.kind === 'result' &&
        !op.mask &&
        op.rect.x === 0 &&
        op.rect.y === 0 &&
        op.rect.w === width &&
        op.rect.h === height,
    );
    const base =
      lastBase >= 0 ? (ops[lastBase] as Extract<(typeof ops)[number], { kind: 'result' }>).asset : layer.asset;
    const output = base ? new Uint8Array(await bytes(base)) : new Uint8Array(width * height * 4);
    if (lastBase >= 0) ops = ops.slice(lastBase + 1);
    for (const op of ops) {
      if (op.kind === 'patch') {
        for (const run of op.patch.runs) output.set(run.rgba, run.start * 4);
        continue;
      }
      const pixels = await bytes(op.asset),
        mask = op.mask ? await bytes(op.mask) : null;
      const { x, y, w, h } = op.rect;
      // Each aligned word carries one RGBA pixel; both views use the same native byte order.
      const source = new Uint32Array(pixels.buffer, pixels.byteOffset, pixels.byteLength / 4);
      const target = new Uint32Array(output.buffer);
      for (let row = 0; row < h; row++) {
        const start = row * w;
        const destination = (y + row) * width + x;
        if (mask) {
          for (let col = 0; col < w; col++) {
            if (mask[start + col] === 255) target[destination + col] = source[start + col];
          }
        } else target.set(source.subarray(start, start + w), destination);
      }
    }
    return output;
  }
  return { bytes, render };
}
