import { isBlueprint } from '../shared/machine-blueprint-schema.ts';
import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { decodePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { playerDesign } from '../shared/machine-custom-player-attempt.ts';
import type { PlayerChallenge } from '../shared/machine-custom-player.ts';
import type { Part } from '../shared/machine.ts';

export type SavedCustomAttempt = {
  schemaVersion: 1;
  id: string;
  savedAt: number;
  challenge: PlayerChallenge;
  placed: Part[];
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
    throw Error('Invalid saved custom attempt.');
  const challenge = decodePlayerChallenge(value.challenge);
  const design = { parts: value.placed, links: [] };
  if (!isBlueprint(design)) throw Error('Invalid saved custom attempt parts.');
  const placed = playerDesign(challenge, design.parts).parts.slice(challenge.level.parts.length);
  const attempt: SavedCustomAttempt = { schemaVersion: 1, id: value.id, savedAt: value.savedAt, challenge, placed };
  if (!matchesMissionValue(value, attempt)) throw Error('Invalid saved custom attempt fields.');
  return attempt;
}

export function newCustomAttempt(challenge: PlayerChallenge, placed: readonly Part[]) {
  return decodeCustomAttempt({ schemaVersion: 1, id: crypto.randomUUID(), savedAt: Date.now(), challenge, placed });
}
