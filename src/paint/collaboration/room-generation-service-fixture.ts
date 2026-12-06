import { SharedRoomFailure, type RoomApi } from './room-api';
import { roomV2Fixture } from './room-project-v2-fixture';
import { captureRoomGeneration } from './room-project-generation';
import { readDocumentV2 } from './document-v2-read';
import type { State } from '../../../apps/paint/src/protocol';

export async function roomGenerationFixture() {
  const f = await roomV2Fixture();
  let state = structuredClone(f.prepared.state!);
  const calls: { path: string; method: string; value?: unknown }[] = [];
  const receipts = new Map<string, { fingerprint: string; ack: unknown }>();
  const flags = { failAfterAccept: false, failState: false, conflict: false, denied: false };
  const api: RoomApi = {
    ...f.api,
    room: async (credential, path, method = 'GET', value) => {
      calls.push({ path, method, value: structuredClone(value) });
      if (flags.denied) throw new SharedRoomFailure('access', 403);
      if (path === '/session') {
        const { v, room, name, member, revision, epoch, documentVersion } = state;
        return { v, room, name, member, revision, epoch, documentVersion, initialized: true };
      }
      if (path === '/state') {
        if (flags.failState) {
          flags.failState = false;
          throw new SharedRoomFailure('network');
        }
        return structuredClone(state);
      }
      if (path === '/generations' && method === 'POST') {
        const request = value as { id: string; update: string; expectedEpoch: number; expectedRevision: number };
        const fingerprint = JSON.stringify(value),
          previous = receipts.get(request.id);
        if (previous) {
          if (previous.fingerprint !== fingerprint) throw new SharedRoomFailure('operation', 409);
          return structuredClone(previous.ack);
        }
        if (flags.conflict) {
          flags.conflict = false;
          state.revision++;
        }
        if (state.epoch !== request.expectedEpoch || state.revision !== request.expectedRevision)
          throw new SharedRoomFailure('operation', 409);
        state = { ...state, epoch: state.epoch! + 1, revision: state.revision + 1, update: request.update };
        const ack = { v: 1, type: 'ack', id: request.id, epoch: state.epoch, revision: state.revision, durable: true };
        receipts.set(request.id, { fingerprint, ack });
        if (flags.failAfterAccept) {
          flags.failAfterAccept = false;
          throw new SharedRoomFailure('network');
        }
        return ack;
      }
      return f.api.room(credential, path, method, value);
    },
  };
  const previous = readDocumentV2(f.prepared.doc);
  const source = {
    ...f.source,
    layers: f.source.layers.map((layer, index) => ({
      ...layer,
      id: previous.layers[index].id,
      order: previous.layers[index].order,
    })),
  };
  const draft = await captureRoomGeneration({
    source,
    previous,
    record: f.prepared.record,
    reason: 'checkpoint',
    stageAsset: f.prepared.stageAsset!,
  });
  return {
    ...f,
    api,
    calls,
    flags,
    draft,
    record: f.prepared.record,
    state: () => structuredClone(state),
    changeState: (change: (value: State) => State) => {
      state = change(state);
    },
  };
}
