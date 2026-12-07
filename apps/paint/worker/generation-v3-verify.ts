import type { V3Schema } from './schema-v3';
import type { OperationRecord } from './record';
import { fail } from './errors';
import { hash } from './bytes';
import { correctionKeyTarget } from '../../../src/paint/collaboration/document-v3-correction-schema';

// An epoch checkpoint compacts history, not the artwork. Retain the exact
// live adjustment entries (including stable record IDs, author and mask
// references). A cleared target has no live stack and is omitted.
export async function verifyV3Generation(before: V3Schema, next: V3Schema) {
  const layers = new Map(before.raster.layers.filter((layer) => !layer.deleted).map((layer) => [layer.id, layer]));
  for (const layer of next.raster.layers)
    if (layers.get(layer.id)?.createdBy !== layer.createdBy) fail(409, 'checkpoint-content-changed');
  const expected = [...before.entries].filter(([key, entry]) => {
    const target = correctionKeyTarget(key);
    return entry.stack && (target.kind === 'composition' || layers.has(target.layerId));
  });
  if (expected.length !== next.entries.size) fail(409, 'checkpoint-correction-changed');
  const puts: Record<string, OperationRecord> = {};
  for (const [key, entry] of expected) {
    const actual = next.entries.get(key);
    if (!actual || JSON.stringify(entry) !== JSON.stringify(actual)) fail(409, 'checkpoint-correction-changed');
    // A carried edit ID belongs to the new generation's immutable ledger
    // even after the next correction replaces this entry.
    puts[`op:${next.raster.epoch}:correction:${entry.id}`] = {
      author: entry.author,
      fingerprint: await hash(JSON.stringify([key, entry])),
    };
  }
  return puts;
}
