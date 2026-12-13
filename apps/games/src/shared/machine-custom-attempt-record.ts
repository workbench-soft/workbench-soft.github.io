import type { Part } from './machine.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { parseCustomJson } from './machine-custom-json.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';
import { playerDesign } from './machine-custom-player-attempt.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import type { ReferenceWire } from './machine-puzzle-builder.ts';
import { copyWire } from './machine-custom-connections.ts';
import { customError } from './machine-custom-error.ts';

export type PlayerAttempt = {
  schemaVersion: 1;
  kind: 'kinetic-player-attempt';
  challenge: PlayerChallenge;
  placed: Part[];
  wires?: ReferenceWire[];
};

export function createPlayerAttempt(
  input: unknown,
  placed: readonly Part[],
  wires: readonly ReferenceWire[] = [],
): PlayerAttempt {
  const challenge = decodePlayerChallenge(input);
  const design = playerDesign(challenge, placed, wires);
  return {
    schemaVersion: 1,
    kind: 'kinetic-player-attempt',
    challenge,
    placed: design.parts.slice(challenge.level.parts.length),
    ...(wires.length ? { wires: wires.map(copyWire) } : {}),
  };
}

// No run result, credit, reference solution or live physics state is portable.
export function decodePlayerAttempt(value: unknown): PlayerAttempt {
  if (!isMissionRecord(value) || value.kind !== 'kinetic-player-attempt' || value.schemaVersion !== 1)
    throw customError('file');
  const additions = { parts: value.placed, links: [] };
  if (!isBlueprint(additions)) throw customError('file');
  // Connection pairs are checked by the shared builder inside createPlayerAttempt.
  const attempt = createPlayerAttempt(value.challenge, additions.parts, (value.wires ?? []) as ReferenceWire[]);
  if (!matchesMissionValue(value, attempt)) throw customError('file');
  return attempt;
}

export function parsePlayerSession(raw: string): PlayerAttempt {
  const value = parseCustomJson(raw);
  if (isMissionRecord(value) && value.kind === 'kinetic-player-attempt') return decodePlayerAttempt(value);
  return createPlayerAttempt(value, []);
}
