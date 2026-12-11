import { LIMIT } from './machine.ts';
import { decodePlayerGoals } from './machine-custom-goals.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { customMissionText } from './machine-custom-draft.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { customBuildArea, isCustomBuildArea } from './machine-custom-build-area.ts';
import { isCustomTickLimit } from './machine-custom-time.ts';
import { PRIVATE_MISSION_BYTES } from './machine-custom-draft-import.ts';
import { decodeCustomInventory } from './machine-custom-inventory.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';
import { decodePlayerReveal } from './machine-custom-reveal.ts';
import { customLineageField } from './machine-custom-lineage.ts';
import { levelConnections } from './machine-custom-connections.ts';

function invalid(): never {
  throw Error('Invalid or unsupported player challenge.');
}

export function decodePlayerChallenge(value: unknown): PlayerChallenge {
  if (
    !isMissionRecord(value) ||
    value.schemaVersion !== 1 ||
    value.kind !== 'kinetic-player-challenge' ||
    value.engine !== REPLAY_ENGINE ||
    !isCustomTickLimit(value.maxTicks)
  )
    invalid();
  if (value.buildArea !== undefined && !isCustomBuildArea(value.buildArea)) invalid();
  const buildArea = customBuildArea(value.buildArea);
  const sourceRevisionId = value.sourceRevisionId;
  if (sourceRevisionId !== undefined && !isCustomRevisionId(sourceRevisionId)) invalid();
  const level = value.level;
  if (!isMissionRecord(level) || typeof level.title !== 'string' || typeof level.description !== 'string') invalid();
  const { budget } = level;
  const initial = { parts: level.parts, links: [] };
  if (!isBlueprint(initial) || typeof budget !== 'number' || !Number.isInteger(budget) || budget < 1) invalid();
  const total = initial.parts.length + budget;
  if (total > LIMIT || !initial.parts.length || initial.parts.some(hasMechanicalSettings)) invalid();
  let previous = -1;
  for (const part of initial.parts) {
    const index = Number(part.id.slice('challenge-'.length));
    if (!Number.isInteger(index) || index <= previous || index >= total || part.id !== 'challenge-' + index) invalid();
    previous = index;
  }
  let goals;
  try {
    goals = decodePlayerGoals(level.goals, initial.parts);
  } catch {
    invalid();
  }
  let reveal, connections;
  try {
    connections = levelConnections(level);
    reveal = { ...decodePlayerReveal(value, budget), ...customLineageField(value.previousRevisionId) };
  } catch {
    invalid();
  }
  const challenge: PlayerChallenge = {
    schemaVersion: 1,
    ...(sourceRevisionId ? { sourceRevisionId } : {}),
    kind: 'kinetic-player-challenge',
    engine: REPLAY_ENGINE,
    maxTicks: value.maxTicks,
    ...(buildArea ? { buildArea } : {}),
    level: {
      title: customMissionText(level.title, 80),
      description: customMissionText(level.description, 400),
      parts: initial.parts.map(copyPart),
      goals,
      budget,
      inventory: decodeCustomInventory(level.inventory, budget),
      ...connections,
    },
    ...reveal,
  };
  if (!matchesMissionValue(value, challenge)) invalid();
  return challenge;
}

export function parsePlayerChallenge(raw: string): PlayerChallenge {
  if (new TextEncoder().encode(raw).length > PRIVATE_MISSION_BYTES) throw Error('Player challenge file is too large.');
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw Error('Invalid player challenge JSON.');
  }
  return decodePlayerChallenge(value);
}
