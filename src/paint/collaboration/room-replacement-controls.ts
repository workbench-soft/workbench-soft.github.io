import { SharedRoomFailure } from './room-api';
import { roomGenerationBasis, type RoomGenerationBasis } from './room-generation-basis';
import { applyRoomGeneration } from './room-generation-apply';
import type { RoomGenerationActionOptions } from './room-generation-action-types';
import type { SharedRoomReplacementPort } from './shared-room-replacement';

export function createRoomReplacementControls(
  options: RoomGenerationActionOptions & {
    busy: () => boolean;
    mutate: <T>(action: () => Promise<T>) => Promise<T>;
  },
) {
  const bases = new Map<string, RoomGenerationBasis>();
  const port: SharedRoomReplacementPort = {
    checkpoint() {
      if (options.busy() || bases.size >= 4) return null;
      try {
        const basis = roomGenerationBasis(options.target, options.active());
        const id = crypto.randomUUID();
        bases.set(id, basis);
        return Object.freeze({ id, ...basis.checkpoint });
      } catch {
        return null;
      }
    },
    replace(source, checkpoint) {
      return options.mutate(async () => {
        const basis = bases.get(checkpoint.id);
        if (!basis || checkpoint.epoch !== basis.checkpoint.epoch || checkpoint.revision !== basis.checkpoint.revision)
          throw new SharedRoomFailure('changed');
        bases.delete(checkpoint.id);
        await applyRoomGeneration(options, basis, () => source, 'resize');
      });
    },
    cancel(checkpoint) {
      bases.delete(checkpoint.id);
    },
  };
  return { port, dispose: () => bases.clear() };
}
