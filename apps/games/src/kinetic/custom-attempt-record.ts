import { decodePlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import type { PlayerChallenge } from '../shared/machine-custom-player.ts';
import type { Part } from '../shared/machine.ts';
import type { ReferenceWire } from '../shared/machine-puzzle-builder.ts';
import { customError } from '../shared/machine-custom-error.ts';

export type SavedCustomAttempt = {
  schemaVersion: 1;
  id: string;
  savedAt: number;
  challenge: PlayerChallenge;
  placed: Part[];
  wires?: ReferenceWire[];
};

export function decodeCustomAttempt(value: unknown): SavedCustomAttempt {
  if (
    !isMissionRecord(value) ||
    value.schemaVersion !== 1 ||
    typeof value.id !== 'string' ||
    !/^[a-f0-9-]{36}$/.test(value.id) ||
    typeof value.savedAt !== 'number' ||
    !Number.isSafeInteger(value.savedAt) ||
    value.savedAt < 0 ||
    value.savedAt > 8640000000000000
  )
    throw customError('savedAttempt');
  const { challenge, placed, wires } = decodePlayerAttempt({
    schemaVersion: 1,
    kind: 'kinetic-player-attempt',
    challenge: value.challenge,
    placed: value.placed,
    ...(value.wires === undefined ? {} : { wires: value.wires }),
  });
  const attempt: SavedCustomAttempt = { schemaVersion: 1, id: value.id, savedAt: value.savedAt, challenge, placed };
  if (wires) attempt.wires = wires;
  if (!matchesMissionValue(value, attempt)) throw customError('savedAttempt');
  return attempt;
}

export function newCustomAttempt(
  challenge: PlayerChallenge,
  placed: readonly Part[],
  id: string = crypto.randomUUID(),
  wires: readonly ReferenceWire[] = [],
) {
  const connections = wires.length ? { wires } : {};
  return decodeCustomAttempt({ schemaVersion: 1, id, savedAt: Date.now(), challenge, placed, ...connections });
}
