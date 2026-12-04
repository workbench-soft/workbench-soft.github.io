import * as Y from 'yjs';
import { limits, type State } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import { roomUpdateId, type RoomPauseReason } from './room-session-types';
import type { DocumentV2Conditions } from './document-v2-context';
import { validateRoomPending } from './room-load-pending';

export function createRoomSessionCache(options: {
  doc: Y.Doc;
  record: StoredRoom;
  storage: RoomStorage;
  now: () => number;
  uuid: () => string;
  changed: () => void;
  failed: () => void;
}) {
  const record = structuredClone(options.record);
  let tail = Promise.resolve(),
    writes = 0,
    saved = false,
    failed = false,
    uncached = false;
  let persisted = new Set<string>();
  const document = () => {
    const bytes = Y.encodeStateAsUpdate(options.doc);
    if (bytes.length > limits.documentBytes) throw new SharedRoomFailure('limit');
    record.document = bytes;
  };
  const checkpoint = (removeId?: string) => {
    if (failed) return Promise.reject(new SharedRoomFailure('storage'));
    writes++;
    options.changed();
    const task = tail
      .then(async () => {
        if (failed) throw new SharedRoomFailure('storage');
        const snapshot = structuredClone(record);
        if (removeId) snapshot.pending = snapshot.pending.filter((entry) => entry.id !== removeId);
        snapshot.updatedAt = options.now();
        await options.storage.save(snapshot);
        if (removeId) record.pending = record.pending.filter((entry) => entry.id !== removeId);
        record.updatedAt = snapshot.updatedAt;
        persisted = new Set(snapshot.pending.map((entry) => entry.id));
        saved = true;
      })
      .catch(() => {
        if (!failed) {
          failed = true;
          record.rejected = 'storage';
          options.failed();
        }
        throw new SharedRoomFailure('storage');
      })
      .finally(() => {
        writes--;
        options.changed();
      });
    tail = task.catch(() => {});
    return task;
  };
  document();
  return {
    record,
    checkpoint,
    get localReady() {
      return saved && !writes && !failed && !uncached;
    },
    get failed() {
      return failed;
    },
    unrecorded() {
      uncached = true;
      options.changed();
    },
    persisted: (id: string) => persisted.has(id),
    append(update: Uint8Array, conditions?: DocumentV2Conditions) {
      document();
      const id = options.uuid();
      if (!roomUpdateId.test(id) || record.pending.some((entry) => entry.id === id))
        throw new SharedRoomFailure('operation');
      const bytes = record.pending.reduce((total, entry) => total + entry.update.length, update.length);
      if (!update.length || bytes > limits.documentBytes || record.pending.length >= limits.operations)
        throw new SharedRoomFailure('limit');
      const entry = { id, update: new Uint8Array(update), ...(conditions ? structuredClone(conditions) : {}) };
      validateRoomPending({ ...record, pending: [...record.pending, entry] });
      record.pending.push(entry);
      if (update.length > limits.updateBytes) record.rejected = 'commit';
      return checkpoint();
    },
    state(state: State, confirmed: Uint8Array) {
      record.member = { ...state.member };
      record.name = state.name;
      record.revision = Math.max(record.revision, state.revision);
      record.initialized = true;
      record.documentVersion = state.documentVersion;
      if (state.documentVersion === 2) record.epoch = state.epoch;
      record.confirmed = {
        revision: state.revision,
        document: new Uint8Array(confirmed),
        ...(state.documentVersion === 2 ? { epoch: state.epoch } : {}),
      };
      document();
      return checkpoint();
    },
    remote(revision: number, confirmed: Uint8Array) {
      record.revision = Math.max(record.revision, revision);
      record.confirmed = {
        revision,
        document: new Uint8Array(confirmed),
        ...(record.documentVersion === 2 ? { epoch: record.epoch } : {}),
      };
      document();
      return checkpoint();
    },
    acknowledge(id: string, revision: number, confirmed: NonNullable<StoredRoom['confirmed']>) {
      if (!record.pending.some((entry) => entry.id === id)) return Promise.resolve();
      record.revision = Math.max(record.revision, revision);
      record.confirmed = structuredClone(confirmed);
      return checkpoint(id);
    },
    reject(reason: RoomPauseReason) {
      record.rejected ??= reason;
      return checkpoint();
    },
    preserve(document: Uint8Array, update: Uint8Array, conditions: DocumentV2Conditions) {
      if (!document.length || document.length > limits.documentBytes) throw new SharedRoomFailure('limit');
      const id = options.uuid();
      const pending = [...record.pending, { id, update: new Uint8Array(update), ...structuredClone(conditions) }];
      validateRoomPending({ ...record, pending });
      record.document = new Uint8Array(document);
      record.pending = pending;
      record.rejected ??= 'commit';
      return checkpoint();
    },
    async flush() {
      await tail;
      if (failed) throw new SharedRoomFailure('storage');
    },
  };
}
export type RoomSessionCache = ReturnType<typeof createRoomSessionCache>;
