import { SharedRoomFailure } from './room-api';
import type { ActiveV3Room } from './room-v3-coordinator-open';
import type { RoomV3Session } from './room-v3-session';
import type { SharedReplacementCheckpoint, SharedRoomReplacementPort } from './shared-room-replacement';

export function createV3ReplacementControls(options: {
  current: () => { room: ActiveV3Room; session: RoomV3Session };
  handoff: (room: ActiveV3Room) => Promise<void>;
  mutate: <T>(action: () => Promise<T>) => Promise<T>;
}): SharedRoomReplacementPort {
  const captured = new WeakMap<SharedReplacementCheckpoint, ActiveV3Room>();
  return {
    checkpoint() {
      try {
        const { room, session } = options.current();
        const revision = session.status().revision;
        if (revision === null) return null;
        const checkpoint = Object.freeze({ id: crypto.randomUUID(), epoch: room.record.epoch, revision });
        captured.set(checkpoint, room);
        return checkpoint;
      } catch {
        return null;
      }
    },
    replace(source, checkpoint) {
      return options.mutate(async () => {
        const previous = captured.get(checkpoint);
        captured.delete(checkpoint);
        const { room, session } = options.current();
        if (!previous || previous !== room || session.status().revision !== checkpoint.revision)
          throw new SharedRoomFailure('changed');
        await session.resize(checkpoint, source);
        await options.handoff(room);
      });
    },
    cancel(checkpoint) {
      captured.delete(checkpoint);
    },
  };
}
