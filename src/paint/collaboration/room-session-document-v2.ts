import * as Y from 'yjs';
import { limits, type State } from '../../../apps/paint/src/protocol';
import { decodeRoomBytes } from './room-bytes';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { validateRoomPending } from './room-load-pending';
import { SharedRoomFailure } from './room-api';
import type { PendingRoomUpdate, StoredRoom } from './room-storage-types';

const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((byte, index) => byte === b[index]);

// Remote assets are verified into the private cache before the live Y.Doc or its
// persisted canonical checkpoint changes. An obsolete async stage never applies.
export function createRoomDocumentV2Projection(
  doc: Y.Doc,
  origin: symbol,
  options: {
    record: StoredRoom;
    ensureAssets: (snapshot: DocumentV2Snapshot, signal?: AbortSignal) => Promise<void>;
    active: () => boolean;
    signal: AbortSignal;
  },
) {
  let current = readDocumentV2(doc);
  let changes = 0;
  const read = (candidate: Y.Doc) => {
    const snapshot = readDocumentV2(candidate);
    if (snapshot.epoch !== options.record.epoch || JSON.stringify(snapshot.header) !== JSON.stringify(current.header))
      throw new SharedRoomFailure('operation');
    return snapshot;
  };
  const validate = (candidate: Y.Doc) => {
    const snapshot = read(candidate);
    validateDocumentV2Transition(current, snapshot);
    return snapshot;
  };
  const ensure = async (snapshot: DocumentV2Snapshot) => {
    await options.ensureAssets(snapshot, options.signal);
    if (!options.active() || options.signal.aborted) throw new SharedRoomFailure('network');
  };
  const canonical = (base: Uint8Array, update?: Uint8Array) => {
    const candidate = new Y.Doc();
    try {
      Y.applyUpdate(candidate, base);
      if (update) Y.applyUpdate(candidate, update);
      const snapshot = read(candidate);
      return { bytes: Y.encodeStateAsUpdate(candidate), snapshot };
    } finally {
      candidate.destroy();
    }
  };
  const merged = (server: Uint8Array, pending: readonly PendingRoomUpdate[]) => {
    validateRoomPending({ ...options.record, pending: [...pending] });
    const candidate = new Y.Doc();
    try {
      Y.applyUpdate(candidate, server);
      for (const entry of pending) Y.applyUpdate(candidate, entry.update);
      const snapshot = validate(candidate);
      const bytes = Y.encodeStateAsUpdate(candidate);
      Y.applyUpdate(candidate, Y.encodeStateAsUpdate(doc));
      if (!same(bytes, Y.encodeStateAsUpdate(candidate))) throw new SharedRoomFailure('operation');
      return { bytes, snapshot };
    } finally {
      candidate.destroy();
    }
  };
  return {
    size: () => ({ width: current.header.width, height: current.header.height }),
    initialize(state: State, pending: readonly PendingRoomUpdate[]) {
      const server = canonical(decodeRoomBytes(state.update, limits.documentBytes));
      const next = merged(server.bytes, pending);
      Y.applyUpdate(doc, next.bytes, origin);
      current = next.snapshot;
      return server.bytes;
    },
    async state(state: State, pending: () => readonly PendingRoomUpdate[]) {
      const server = canonical(decodeRoomBytes(state.update, limits.documentBytes));
      await ensure(server.snapshot);
      for (;;) {
        const vector = Y.encodeStateVector(doc),
          previous = changes;
        const next = merged(server.bytes, pending());
        await ensure(next.snapshot);
        if (previous !== changes || !same(vector, Y.encodeStateVector(doc))) continue;
        Y.applyUpdate(doc, next.bytes, origin);
        current = next.snapshot;
        return server.bytes;
      }
    },
    async update(encoded: string, confirmed: Uint8Array) {
      const update = decodeRoomBytes(encoded, limits.updateBytes);
      const server = canonical(confirmed, update);
      await ensure(server.snapshot);
      for (;;) {
        const vector = Y.encodeStateVector(doc),
          previous = changes,
          candidate = new Y.Doc();
        try {
          Y.applyUpdate(candidate, Y.encodeStateAsUpdate(doc));
          Y.applyUpdate(candidate, update);
          const snapshot = validate(candidate);
          await ensure(snapshot);
          if (previous !== changes || !same(vector, Y.encodeStateVector(doc))) continue;
          Y.applyUpdate(doc, update, origin);
          current = snapshot;
          return server.bytes;
        } finally {
          candidate.destroy();
        }
      }
    },
    acknowledge(update: Uint8Array, revision: number, confirmed: NonNullable<StoredRoom['confirmed']>) {
      const next = canonical(confirmed.document, update);
      if (revision <= confirmed.revision && !same(next.bytes, confirmed.document))
        throw new SharedRoomFailure('operation');
      return { revision: Math.max(revision, confirmed.revision), document: next.bytes, epoch: options.record.epoch };
    },
    validate() {
      current = validate(doc);
      changes++;
    },
  };
}
