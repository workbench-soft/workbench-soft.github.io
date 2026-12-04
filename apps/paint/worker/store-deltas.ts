import * as Y from 'yjs';
import { limits } from '../src/protocol';
import { fail } from './errors';

export const deltaKey = (revision: number) => 'delta:' + revision;

export async function replayDeltas(storage: DurableObjectStorage, doc: Y.Doc, checkpoint: number, revision: number) {
  const count = revision - checkpoint;
  if (!Number.isSafeInteger(count) || count < 0 || count > 64) fail(503, 'corrupt-room');
  if (!count) return;
  const keys = Array.from({ length: count }, (_, i) => deltaKey(checkpoint + i + 1));
  const deltas = await storage.get<Uint8Array>(keys);
  for (const key of keys) {
    const delta = deltas.get(key);
    if (!(delta instanceof Uint8Array) || delta.length > limits.updateBytes) fail(503, 'corrupt-room');
    Y.applyUpdate(doc, delta);
  }
}
