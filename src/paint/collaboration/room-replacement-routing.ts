import { SharedRoomFailure } from './room-api';
import { registerSharedRoomReplacement } from './shared-room-replacement';
import type { SharedReplacementCheckpoint, SharedRoomReplacementPort } from './shared-room-replacement';

export function registerMixedRoomReplacement(
  target: EventTarget,
  legacy: SharedRoomReplacementPort,
  v3: SharedRoomReplacementPort,
  activeV3: () => boolean,
) {
  const owners = new WeakMap<SharedReplacementCheckpoint, SharedRoomReplacementPort>();
  return registerSharedRoomReplacement(target, {
    checkpoint() {
      const port = activeV3() ? v3 : legacy;
      const checkpoint = port.checkpoint();
      if (checkpoint) owners.set(checkpoint, port);
      return checkpoint;
    },
    async replace(source, checkpoint) {
      const port = owners.get(checkpoint);
      owners.delete(checkpoint);
      if (!port) throw new SharedRoomFailure('changed');
      await port.replace(source, checkpoint);
    },
    cancel(checkpoint) {
      owners.get(checkpoint)?.cancel(checkpoint);
      owners.delete(checkpoint);
    },
  });
}
