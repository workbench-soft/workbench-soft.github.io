import * as Y from 'yjs';
import type { RoomRecord, RetainedEpoch } from './record';
import { deletePrefix, deleteValues, putValues } from './storage-batches';
import { fail } from './errors';
const chunkSize = 64 * 1024;
const prefix = (epoch: number) => `retained:${epoch}:`;
export function retentionPins(record: RoomRecord) {
  const pinned = new Set([...(record.epochAssets ?? []), ...(record.retained?.assets ?? [])]);
  for (const [id, asset] of Object.entries(record.assets)) {
    if (asset.pinned && !pinned.has(id)) asset.retiredAt = Date.now();
    asset.pinned = pinned.has(id);
    if (asset.pinned) delete asset.retiredAt;
  }
}
export async function storeGeneration(
  txn: DurableObjectTransaction,
  previous: RoomRecord,
  next: RoomRecord,
  archive: Uint8Array | null,
) {
  if (previous.retained) await deletePrefix(txn, prefix(previous.retained.epoch));
  await deletePrefix(txn, `receipt:${previous.epoch}:`);
  await deletePrefix(txn, `op:${previous.epoch}:`);
  if (archive && next.retained) {
    const values: Record<string, Uint8Array> = {};
    for (let i = 0; i < archive.length; i += chunkSize)
      values[prefix(previous.epoch!) + i / chunkSize] = archive.slice(i, i + chunkSize);
    await putValues(txn, values);
  }
  const keep = new Set(next.generationReceipts);
  await deleteValues(
    txn,
    (previous.generationReceipts ?? []).filter((key) => !keep.has(key)),
  );
}
export async function loadRetained(storage: DurableObjectStorage, retained: RetainedEpoch) {
  const doc = new Y.Doc(),
    bytes = new Uint8Array(retained.bytes);
  try {
    // Read at most 1 MiB of chunks alongside the reconstruction buffer.
    for (let start = 0; start < retained.chunks; start += 16) {
      const count = Math.min(16, retained.chunks - start);
      const keys = Array.from({ length: count }, (_, i) => prefix(retained.epoch) + (start + i));
      const chunks = await storage.get<Uint8Array>(keys);
      for (const [i, key] of keys.entries()) {
        const offset = (start + i) * chunkSize;
        const chunk = chunks.get(key);
        if (!(chunk instanceof Uint8Array) || chunk.length !== Math.min(chunkSize, bytes.length - offset))
          fail(503, 'corrupt-room');
        bytes.set(chunk, offset);
      }
    }
    Y.applyUpdate(doc, bytes);
    return doc;
  } catch (error) {
    doc.destroy();
    throw error;
  }
}
export const retainedPrefix = prefix;
