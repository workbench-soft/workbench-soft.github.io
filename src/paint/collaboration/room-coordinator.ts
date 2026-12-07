import { createLegacyRoomCoordinator } from './room-coordinator-legacy';
import type { SharedRoomCoordinatorOptions } from './room-coordinator-types';
import type { SharedRoomControlsPort } from './shared-room-types';

export type SharedRoomCoordinator = { port: SharedRoomControlsPort; dispose: () => Promise<void> };

export async function createSharedRoomCoordinator(
  options: SharedRoomCoordinatorOptions,
): Promise<SharedRoomCoordinator> {
  const legacy = await createLegacyRoomCoordinator(options);
  if (!options.v3) return legacy;
  try {
    const { createV3RoomCoordinator } = await import('./room-v3-coordinator');
    const { createMixedRoomCoordinator } = await import('./room-coordinator-mixed');
    const v3 = await createV3RoomCoordinator(options.target, options.v3, options.locks);
    return createMixedRoomCoordinator(legacy, v3, options.v3.createRooms === true);
  } catch (error) {
    await legacy.dispose();
    throw error;
  }
}
