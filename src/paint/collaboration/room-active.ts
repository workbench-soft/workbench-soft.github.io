import { connectSharedEditor } from './editor-connection';
import { connectSharedPresence } from './presence-controller';
import { createRoomSession } from './room-session';
import { createSharedMetadata } from './shared-metadata';
import { SharedRoomFailure, type RoomApi } from './room-api';
import type { RoomStorage } from './room-storage-types';
import type { PreparedRoom } from './room-project-types';
import type { EditorStatusSnapshot } from './editor-status-types';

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
  let closing: Promise<void> | undefined;
  const dispose = () => {
    if (closing) return closing;
    closing = Promise.resolve().then(async () => {
      let failure: unknown;
      const run = async (action: () => unknown) => {
        try {
          await action();
        } catch (error) {
          failure ??= error;
        }
      };
      for (const stop of stops.splice(0)) await run(stop);
      await run(() => presence?.dispose());
      await run(() => connection?.dispose());
      await run(() => session?.dispose());
      if (prepared.state) await run(() => storage.save({ ...(session?.record ?? prepared.record), active: false }));
      await run(prepared.dispose);
      await run(() => options.left(failure));
    });
    return closing;
  };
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
      });
    }
    await session?.ready;
    const recovered: Partial<EditorStatusSnapshot> = {
      projectName: prepared.record.name + ' (recovered copy)',
      role: 'viewer' as const,
      connection: 'offline' as const,
      localReady: true,
      pendingOperations: prepared.record.pending.length,
      durable: false,
      error: prepared.record.rejected ?? 'connection',
    };
    connection = connectSharedEditor({
      target,
      doc: prepared.doc,
      role: session ? session.role : () => 'viewer',
      readBase: prepared.readBase,
      status: session ? { projectName: prepared.record.name } : recovered,
      statusSource: session?.statusSource,
      onError: () => {
        void session
          ?.pause(session.statusSource.getSnapshot().error === 'access' ? 'access' : 'commit')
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
        size: () => createSharedMetadata(prepared.doc).header()!,
        visibility: target,
      });
    return {
      session,
      connection,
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
