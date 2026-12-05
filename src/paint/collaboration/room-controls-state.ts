import type { SharedRoomState } from './shared-room-types';

export function createRoomControlsState() {
  let state: SharedRoomState = Object.freeze({ mode: 'local', busy: false });
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(patch: Partial<SharedRoomState>) {
      if (
        Object.keys(patch).every((key) => state[key as keyof SharedRoomState] === patch[key as keyof SharedRoomState])
      )
        return;
      state = Object.freeze({ ...state, ...patch });
      for (const listener of listeners) listener();
    },
    clear: () => listeners.clear(),
  };
}
