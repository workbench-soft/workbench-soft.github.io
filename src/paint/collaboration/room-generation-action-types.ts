import type { RoomActionOptions } from './room-action-types';
import type { ActiveRoom } from './room-active';

export type RoomGenerationActionOptions = Omit<RoomActionOptions, 'local'> & {
  active: () => ActiveRoom | null;
  detach: (expected: ActiveRoom) => Promise<void>;
  assertLive: () => void;
};
