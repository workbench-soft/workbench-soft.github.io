import { SharedRoomFailure } from './room-api';
import { serverState } from './room-load-state';
import { createRoomDocumentProjection } from './room-session-document';
import { createRoomDocumentV2Projection } from './room-session-document-v2';
import { roomScheduler, type RoomPauseReason, type RoomSessionOptions } from './room-session-types';

export type RoomSessionRuntime = {
  paused?: RoomPauseReason;
  disposed: boolean;
  preserved: boolean;
  drafts: number;
  connection: 'connecting' | 'connected' | 'offline';
  synced: boolean;
};
export function prepareRoomSession(options: RoomSessionOptions) {
  if (options.record.pendingGeneration) throw new SharedRoomFailure('generation');
  if (options.record.origin !== options.api.origin) throw new SharedRoomFailure('access');
  options.api.path(options.record);
  const now = options.now ?? Date.now,
    scheduler = options.scheduler ?? roomScheduler;
  const remote = Symbol('authenticated-room-update');
  const initial = serverState(options.state, options.record);
  const runtime: RoomSessionRuntime = {
    paused:
      options.record.rejected ??
      (initial.member.role === 'viewer' && options.record.pending.length ? 'access' : undefined),
    disposed: false,
    preserved: false,
    drafts: 0,
    connection: options.offline ? 'offline' : 'connecting',
    synced: false,
  };
  const staging = new AbortController();
  const projection =
    initial.documentVersion === 2
      ? createRoomDocumentV2Projection(options.doc, remote, {
          record: options.record,
          active: () => !runtime.disposed && !runtime.paused,
          signal: staging.signal,
          ensureAssets:
            options.ensureAssets ??
            (async (snapshot) => {
              if (snapshot.assets.size) throw new SharedRoomFailure('operation');
            }),
        })
      : createRoomDocumentProjection(options.doc, remote);
  const confirmed = runtime.paused
    ? options.record.confirmed
    : {
        revision: initial.revision,
        document: projection.initialize(initial, options.record.pending),
        ...(initial.documentVersion === 2 ? { epoch: initial.epoch } : {}),
      };
  const record = {
    ...options.record,
    name: initial.name,
    member: initial.member,
    revision: initial.revision,
    documentVersion: initial.documentVersion,
    ...(initial.documentVersion === 2 ? { epoch: initial.epoch } : {}),
    confirmed,
    ...(runtime.paused ? { rejected: runtime.paused } : {}),
  };
  return { options, now, scheduler, remote, initial, runtime, staging, projection, record };
}
export type RoomSessionSeed = ReturnType<typeof prepareRoomSession>;
