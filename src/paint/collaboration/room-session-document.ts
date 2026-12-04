import * as Y from 'yjs';
import { limits, type State } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { validateRoomDocument } from './room-load-document';
import type { PendingRoomUpdate } from './room-storage-types';
import { roomUpdateId } from './room-session-types';

export function createRoomDocumentProjection(doc: Y.Doc, origin: symbol) {
  const initial = validateRoomDocument(doc);
  const identities = new Map(initial.layers.map((layer) => [layer.id, layer.asset]));
  const validate = (candidate: Y.Doc) => {
    const next = validateRoomDocument(candidate);
    if (
      JSON.stringify(next.header) !== JSON.stringify(initial.header) ||
      next.layers.length !== identities.size ||
      next.layers.some((layer) => !identities.has(layer.id) || identities.get(layer.id) !== layer.asset)
    )
      throw new SharedRoomFailure('operation');
  };
  const appendConfirmed = (base: Uint8Array, update: Uint8Array) => {
    const candidate = new Y.Doc();
    try {
      Y.applyUpdate(candidate, base);
      Y.applyUpdate(candidate, update);
      validate(candidate);
      return Y.encodeStateAsUpdate(candidate);
    } finally {
      candidate.destroy();
    }
  };
  const projection = {
    size: () => ({ width: initial.header.width, height: initial.header.height }),
    initialize(state: State, pending: readonly PendingRoomUpdate[]) {
      const candidate = new Y.Doc();
      try {
        Y.applyUpdate(candidate, decodeRoomBytes(state.update, limits.documentBytes));
        validate(candidate);
        const server = Y.encodeStateAsUpdate(candidate);
        let size = 0;
        const ids = new Set<string>();
        if (pending.length > limits.operations) throw new SharedRoomFailure('limit');
        for (const entry of pending) {
          size += entry.update.length;
          if (
            !roomUpdateId.test(entry.id) ||
            ids.has(entry.id) ||
            !(entry.update instanceof Uint8Array) ||
            !entry.update.length ||
            entry.update.length > limits.updateBytes ||
            size > limits.documentBytes
          )
            throw new SharedRoomFailure('limit');
          ids.add(entry.id);
          Y.applyUpdate(candidate, entry.update);
        }
        validate(candidate);
        const canonical = Y.encodeStateAsUpdate(candidate);
        // A higher revision must still contain every accepted local structure.
        // Never bless unrelated cached bytes simply because the outbox is empty.
        Y.applyUpdate(candidate, Y.encodeStateAsUpdate(doc));
        const combined = Y.encodeStateAsUpdate(candidate);
        if (canonical.length !== combined.length || canonical.some((byte, index) => byte !== combined[index]))
          throw new SharedRoomFailure('operation');
        Y.applyUpdate(doc, canonical, origin);
        return server;
      } finally {
        candidate.destroy();
      }
    },
    update(encoded: string, confirmed: Uint8Array) {
      const update = decodeRoomBytes(encoded, limits.updateBytes);
      const server = appendConfirmed(confirmed, update);
      const candidate = new Y.Doc();
      try {
        Y.applyUpdate(candidate, Y.encodeStateAsUpdate(doc));
        Y.applyUpdate(candidate, update);
        validate(candidate);
        Y.applyUpdate(doc, update, origin);
        return server;
      } finally {
        candidate.destroy();
      }
    },
    acknowledge(update: Uint8Array, revision: number, confirmed: { revision: number; document: Uint8Array }) {
      const document = appendConfirmed(confirmed.document, update);
      if (
        revision <= confirmed.revision &&
        (document.length !== confirmed.document.length || document.some((byte, i) => byte !== confirmed.document[i]))
      )
        throw new SharedRoomFailure('operation');
      return { revision: Math.max(revision, confirmed.revision), document };
    },
    validate: () => validate(doc),
  };
  return {
    ...projection,
    state: (state: State, pending: () => readonly PendingRoomUpdate[]) => projection.initialize(state, pending()),
  };
}
