import { SharedRoomFailure } from './room-api';
import type { RoomStorage } from './room-storage-types';
import type { PreparedRoom } from './room-project-types';
import type { RoomSession } from './room-session';

export function createRoomActiveCleanup(options: {
  storage: RoomStorage;
  prepared: PreparedRoom;
  resources: () => {
    session: RoomSession | null;
    presence?: { dispose: () => void };
    connection?: { dispose: () => void | Promise<void> };
  };
  stops: (() => void)[];
  left: (error?: unknown) => void | Promise<void>;
}) {
  let closing: Promise<void> | undefined, closingFailure: unknown;
  return {
    failure: () => closingFailure,
    dispose() {
      return (closing ??= Promise.resolve().then(async () => {
        const { session, presence, connection } = options.resources();
        let failure: unknown;
        const run = async (action: () => unknown) => {
          try {
            await action();
          } catch (error) {
            failure ??= error;
          }
        };
        for (const stop of options.stops.splice(0)) await run(stop);
        await run(() => presence?.dispose());
        await run(() => connection?.dispose());
        await run(() => session?.dispose());
        if (options.prepared.state)
          await run(async () => {
            try {
              await options.storage.save({ ...(session?.record ?? options.prepared.record), active: false });
            } catch {
              throw new SharedRoomFailure('storage');
            }
          });
        await run(options.prepared.dispose);
        closingFailure = failure;
        await run(() => options.left(failure));
      }));
    },
  };
}
