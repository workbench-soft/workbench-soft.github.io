import type { Part } from './machine.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { PRIVATE_MISSION_BYTES } from './machine-custom-draft-import.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';
import { playerDesign } from './machine-custom-player-attempt.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';

export type PlayerAttempt = {
  schemaVersion: 1;
  kind: 'kinetic-player-attempt';
  challenge: PlayerChallenge;
  placed: Part[];
};

export function createPlayerAttempt(input: unknown, placed: readonly Part[]): PlayerAttempt {
  const challenge = decodePlayerChallenge(input);
  const design = playerDesign(challenge, placed);
  return {
    schemaVersion: 1,
    kind: 'kinetic-player-attempt',
    challenge,
    placed: design.parts.slice(challenge.level.parts.length),
  };
}

// No run result, credit, reference solution or live physics state is portable.
export function decodePlayerAttempt(value: unknown): PlayerAttempt {
  if (!isMissionRecord(value) || value.kind !== 'kinetic-player-attempt' || value.schemaVersion !== 1)
    throw Error('Invalid or unsupported player attempt.');
  const additions = { parts: value.placed, links: [] };
  if (!isBlueprint(additions)) throw Error('Invalid or unsupported player attempt.');
  const attempt = createPlayerAttempt(value.challenge, additions.parts);
  if (!matchesMissionValue(value, attempt)) throw Error('Invalid or unsupported player attempt.');
  return attempt;
}

export function parsePlayerSession(raw: string): PlayerAttempt {
  if (new TextEncoder().encode(raw).length > PRIVATE_MISSION_BYTES) throw Error('Player challenge file is too large.');
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw Error('Invalid player challenge JSON.');
  }
  if (isMissionRecord(value) && value.kind === 'kinetic-player-attempt') return decodePlayerAttempt(value);
  return createPlayerAttempt(value, []);
}

