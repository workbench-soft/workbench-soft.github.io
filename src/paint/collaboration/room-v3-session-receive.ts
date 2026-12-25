import type { ServerMessage } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import type { createV3SessionRuntime } from './room-v3-session-runtime';
import type { V3SessionState } from './room-v3-session-state';

/** Applies the messages of the room one after another, as long as their connection is the current one. */
export const createV3SessionReceive =
  (state: V3SessionState, runtime: () => ReturnType<typeof createV3SessionRuntime>) =>
  (message: ServerMessage, guard: () => void) =>
    runtime().queue(async () => {
      guard();
      if (message.type === 'state') await state.state(message);
      else if (message.type === 'update') await state.update(message);
      else throw new SharedRoomFailure('operation');
      guard();
      await runtime().flags();
    });
