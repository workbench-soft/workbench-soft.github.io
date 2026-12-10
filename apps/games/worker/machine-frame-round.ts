import { isFrame } from './machine-peer-frame.ts';
import type { RoomRound } from '../src/shared/machine-room-round.ts';

/**
 * Stamps a simulation frame with the room's current round ID, taken from the
 * round record the room already keeps. Clients drop frames from another round.
 * Other messages, and rooms whose round record is unavailable, pass unchanged.
 */
export function stampFrameRound(value: unknown, round: RoomRound | undefined): unknown {
  if (!round || !isFrame(value)) return value;
  return { ...(value as object), roundId: round.roundId };
}
