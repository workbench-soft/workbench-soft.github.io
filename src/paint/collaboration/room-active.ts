import { connectSharedEditor } from './editor-connection';
import { connectSharedPresence } from './presence-controller';
import { createRoomSession } from './room-session';
import { roomActiveDocument } from './room-active-v2';
import { createRoomActiveCleanup } from './room-active-cleanup';
import { recoveredRoomStatus } from './room-active-status';
import { SharedRoomFailure, type RoomApi } from './room-api';
import type { RoomStorage } from './room-storage-types';
import type { PreparedRoom } from './room-project-types';

export async function attachRoom(options: {
  target: Document;
  api: RoomApi;
  storage: RoomStorage;
  prepared: PreparedRoom;
  changed: () => void;
  left: (error?: unknown) => void | Promise<void>;
}) {
  const { target, api, storage, prepared } = options;
  let session: ReturnType<typeof createRoomSession> | null = null;
  let connection: ReturnType<typeof connectSharedEditor> | undefined;
  let presence: ReturnType<typeof connectSharedPresence> | undefined;
  const stops: (() => void)[] = [];
  const cleanup = createRoomActiveCleanup({ ...options, stops, resources: () => ({ session, presence, connection }) });
  const dispose = cleanup.dispose;
  try {
    if (prepared.state) {
      try {
        await storage.save({ ...prepared.record, active: true });
      } catch {
        throw new SharedRoomFailure('storage');
      }
      prepared.record.active = true;
      session = createRoomSession({
        api,
        storage,
        record: prepared.record,
        doc: prepared.doc,
        state: prepared.state,
        offline: prepared.offline,
        ensureAssets: prepared.ensureAssets,
        uploadAssets: prepared.uploadAssets,
      });
    }
    await session?.ready;
    const document = roomActiveDocument(prepared, session);
    connection = connectSharedEditor({
      target,
      doc: prepared.doc,
      role: session ? session.role : () => 'viewer',
      readBase: prepared.readBase,
      documentV2: document.capability,
      status: session ? { projectName: prepared.record.name } : recoveredRoomStatus(prepared),
      statusSource: session?.statusSource,
      onError: (error) => {
        void session
          ?.pause(
            error instanceof SharedRoomFailure && error.code === 'storage'
              ? 'storage'
              : session.statusSource.getSnapshot().error === 'access'
                ? 'access'
                : 'commit',
          )
          .catch(() => {});
        options.changed();
      },
    });
    stops.push(
      connection.subscribe(() => {
        if (connection!.getSnapshot().status === 'disposed') void dispose();
      }),
    );
    if (session)
      stops.push(
        session.statusSource.subscribe(() => {
          connection!.refresh();
          options.changed();
        }),
      );
    if (!(await connection.ready)) throw new SharedRoomFailure('operation');
    if (session)
      presence = connectSharedPresence({
        target,
        awareness: session.awareness,
        identity: prepared.record.identity,
        size: () => document.header,
        visibility: target,
      });
    return {
      session,
      connection,
      prepared,
      epoch: document.epoch,
      get failure() {
        return cleanup.failure();
      },
      dispose,
      get record() {
        return session?.record ?? prepared.record;
      },
    };
  } catch (error) {
    await dispose();
    throw error;
  }
}
export type ActiveRoom = Awaited<ReturnType<typeof attachRoom>>;
