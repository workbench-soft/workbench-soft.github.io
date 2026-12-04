import type { SharedRoomError } from './shared-room-types';

export class SharedRoomFailure extends Error {
  constructor(
    readonly code: SharedRoomError,
    readonly status = 0,
  ) {
    super('Shared project action failed: ' + code);
  }
}
