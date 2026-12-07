import * as Y from 'yjs';
import { limits, type Update } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { prepareDocumentV3Projection, type CorrectionProjection } from './document-v3-projection';
import { readRoomV3State, type RoomV3Identity, type RoomV3State } from './room-v3-state';
import { roomKeys, roomObject, roomUuid, serverMember } from './room-load-values';
import type { ReadDocumentV2Asset } from './document-v2-replay';
import type { DocumentV2AssetRef } from './document-v2-types';

export function createRoomV3Receiver(options: {
  identity: RoomV3Identity;
  ensureAssets: (snapshot: { assets: Map<string, DocumentV2AssetRef> }, signal: AbortSignal) => Promise<void>;
  readAsset: ReadDocumentV2Asset;
  publish: (projection: CorrectionProjection, state: RoomV3State) => void;
}) {
  const owner = new AbortController();
  let accepted: { doc: Y.Doc; projection: CorrectionProjection; state: RoomV3State } | undefined;
  let tail = Promise.resolve();
  const identity = { ...options.identity };
  const queue = (task: () => Promise<void>) => {
    const next = tail.then(async () => {
      owner.signal.throwIfAborted();
      await task();
    });
    tail = next.catch(() => {});
    return next;
  };
  async function admit(state: RoomV3State, bytes: Uint8Array, delta: boolean) {
    const doc = new Y.Doc();
    try {
      if (delta) Y.applyUpdate(doc, Y.encodeStateAsUpdate(accepted!.doc));
      Y.applyUpdate(doc, bytes);
      const snapshot = readDocumentV3(doc);
      if (snapshot.raster.epoch !== identity.epoch) throw new SharedRoomFailure('operation');
      if (accepted) validateDocumentV2Transition(accepted.projection.snapshot.raster, snapshot.raster);
      const encoded = Y.encodeStateAsUpdate(doc);
      if (accepted && state.revision === accepted.state.revision) {
        const previous = Y.encodeStateAsUpdate(accepted.doc);
        if (encoded.length !== previous.length || encoded.some((byte, i) => byte !== previous[i]))
          throw new SharedRoomFailure('operation');
      }
      const assets = new Map<string, DocumentV2AssetRef>();
      for (const [digest, ref] of snapshot.assets) {
        const previous = accepted?.projection.snapshot.assets.get(digest);
        if (previous && (previous.kind !== ref.kind || previous.width !== ref.width || previous.height !== ref.height))
          throw new SharedRoomFailure('operation');
        if (!previous) assets.set(digest, ref);
      }
      await options.ensureAssets({ assets }, owner.signal);
      const projection = await prepareDocumentV3Projection(snapshot, options.readAsset, owner.signal, accepted?.projection);
      owner.signal.throwIfAborted();
      state = { ...state, update: encodeRoomBytes(encoded) };
      options.publish(projection, state);
      owner.signal.throwIfAborted();
      accepted?.doc.destroy();
      accepted = { doc, projection, state };
      identity.memberId = state.member.id;
      identity.revision = state.revision;
    } finally {
      if (accepted?.doc !== doc) doc.destroy();
    }
  }
  return {
    state: (raw: unknown) => queue(async () => {
      const state = readRoomV3State(raw, identity);
      await admit(state, decodeRoomBytes(state.update, limits.documentBytes), false);
    }),
    update: (raw: Update) => queue(async () => {
      const message = roomObject(raw);
      roomKeys(message, ['v', 'type', 'id', 'epoch', 'revision', 'update', 'durable']);
      if (!accepted || message.v !== 1 || message.type !== 'update' || message.durable !== true ||
        typeof message.id !== 'string' || !roomUuid.test(message.id) || message.epoch !== identity.epoch ||
        message.revision !== accepted.state.revision + 1) throw new SharedRoomFailure('operation');
      serverMember(accepted.state.member);
      await admit({ ...accepted.state, revision: raw.revision, update: raw.update },
        decodeRoomBytes(raw.update, limits.documentBytes), true);
    }),
    current: () => accepted ? { revision: accepted.state.revision, epoch: accepted.state.epoch } : null,
    dispose() {
      owner.abort();
      accepted?.doc.destroy();
      accepted = undefined;
    },
  };
}
