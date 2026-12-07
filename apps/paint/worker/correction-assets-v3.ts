import type { PaintRoom } from './room';
import type { RoomRecord } from './record';
import type { V3Schema } from './schema-v3';
import { assetKey, assetMatches } from './asset-identity';
import { fail } from './errors';

function masks(schema: V3Schema | null) {
  const result = new Set<string>();
  for (const entry of schema?.entries.values() ?? [])
    for (const record of entry.stack?.records ?? []) if (record.mask) result.add(record.mask.asset);
  return result;
}

// The generic RGBA upload permits arbitrary RGB. A correction mask is
// stricter: check newly referenced coverage bytes before publishing state.
export async function verifyV3CorrectionAssets(
  room: PaintRoom,
  record: RoomRecord,
  before: V3Schema | null,
  after: V3Schema,
) {
  const previous = masks(before);
  for (const digest of masks(after)) {
    if (previous.has(digest)) continue;
    const known = record.assets[digest];
    const stored = await room.env.PAINT_ASSETS.get(assetKey(record.room, digest));
    if (!stored || !known || !assetMatches(stored, known, digest)) fail(503, 'asset-integrity');
    const reader = stored.body.getReader();
    let offset = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (let i = 0; i < value.length; i++, offset++)
          if (offset % 4 !== 3 && value[i] !== 0) fail(400, 'invalid-correction-mask');
      }
      if (offset !== known.bytes) fail(503, 'asset-integrity');
    } finally {
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  }
}
