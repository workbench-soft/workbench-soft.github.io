import * as Y from 'yjs';
import { limits } from '../src/protocol';
import { fail } from './errors';
import { roomKey, type RoomRecord, type Receipt } from './record';
import { deleteValues, putValues } from './storage-batches';
export const receiptKey = (member: string, id: string, epoch?: number) =>
  'receipt:' + (epoch === undefined ? '' : epoch + ':') + member + ':' + id;

const chunkBytes = 64 * 1024;
const snapshotKey = (index: number) => 'snapshot:' + index;
const deltaKey = (revision: number) => 'delta:' + revision;
function chunkMap(prefix: (index: number) => string, bytes: Uint8Array) {
  const entries: Record<string, Uint8Array> = {};
  for (let i = 0; i < bytes.length; i += chunkBytes) entries[prefix(i / chunkBytes)] = bytes.slice(i, i + chunkBytes);
  return entries;
}
export class Store {
  constructor(readonly storage: DurableObjectStorage) {}
  async load() {
    const record = await this.storage.get<RoomRecord>(roomKey);
    if (!record) return { record: null, doc: new Y.Doc() };
    if (
      record.version !== 1 ||
      !Number.isSafeInteger(record.revision) ||
      record.snapshotBytes > limits.documentBytes ||
      record.snapshotChunks > Math.ceil(limits.documentBytes / chunkBytes) ||
      record.logCount > 64
    )
      fail(503, 'corrupt-room');
    const doc = new Y.Doc();
    try {
      if (record.snapshotBytes) {
        const keys = Array.from({ length: record.snapshotChunks }, (_, i) => snapshotKey(i));
        const chunks = await this.storage.get<Uint8Array>(keys);
        const bytes = new Uint8Array(record.snapshotBytes);
        for (let i = 0; i < keys.length; i++) {
          const chunk = chunks.get(keys[i]);
          if (!(chunk instanceof Uint8Array) || chunk.length !== Math.min(chunkBytes, bytes.length - i * chunkBytes))
            fail(503, 'corrupt-room');
          bytes.set(chunk, i * chunkBytes);
        }
        Y.applyUpdate(doc, bytes);
      }
      for (let revision = record.checkpointRevision + 1; revision <= record.revision; revision++) {
        const delta = await this.storage.get<Uint8Array>(deltaKey(revision));
        if (!(delta instanceof Uint8Array) || delta.length > limits.updateBytes) fail(503, 'corrupt-room');
        Y.applyUpdate(doc, delta);
      }
      return { record, doc };
    } catch (error) {
      doc.destroy();
      throw error;
    }
  }
  async save(record: RoomRecord) {
    await this.storage.put(roomKey, record);
  }
  receipt(member: string, id: string, epoch?: number) {
    return this.storage.get<Receipt>(receiptKey(member, id, epoch));
  }
  async commit(
    previous: RoomRecord,
    next: RoomRecord,
    doc: Y.Doc,
    delta: Uint8Array,
    receiptKey: string,
    receipt: Receipt,
    checkpoint = false,
    extra: { put?: Record<string, unknown>; prepare?: (transaction: DurableObjectTransaction) => Promise<void> } = {},
  ) {
    const fold =
      checkpoint ||
      !previous.initialized ||
      previous.logCount >= 63 ||
      previous.logBytes + delta.length > limits.updateBytes;
    const snapshot = fold ? Y.encodeStateAsUpdate(doc) : null;
    if (snapshot && snapshot.length > limits.documentBytes) fail(413, 'document-quota');
    next.snapshotBytes = snapshot?.length ?? previous.snapshotBytes;
    next.snapshotChunks = snapshot ? Math.ceil(snapshot.length / chunkBytes) : previous.snapshotChunks;
    next.checkpointRevision = snapshot ? next.revision : previous.checkpointRevision;
    next.logCount = snapshot ? 0 : previous.logCount + 1;
    next.logBytes = snapshot ? 0 : previous.logBytes + delta.length;
    await this.storage.transaction(async (txn) => {
      await extra.prepare?.(txn);
      if (snapshot) {
        await txn.put(chunkMap(snapshotKey, snapshot));
        const obsolete = Array.from({ length: Math.max(0, previous.snapshotChunks - next.snapshotChunks) }, (_, i) =>
          snapshotKey(next.snapshotChunks + i),
        );
        for (let revision = previous.checkpointRevision + 1; revision <= previous.revision; revision++)
          obsolete.push(deltaKey(revision));
        if (obsolete.length) await deleteValues(txn, obsolete);
      } else await txn.put(deltaKey(next.revision), delta);
      await txn.put({ [roomKey]: next, [receiptKey]: receipt });
      if (extra.put) await putValues(txn, extra.put);
    });
    // Explicitly await durable confirmation before any peer or caller sees success.
    await this.storage.sync();
  }
}
