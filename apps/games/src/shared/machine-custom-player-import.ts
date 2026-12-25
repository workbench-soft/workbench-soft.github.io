import { LIMIT } from './machine.ts';
import type { Goal } from './machine-level-types.ts';
import { decodePlayerGoals } from './machine-custom-goals.ts';
import { requirePart } from './machine-custom-required-part.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { customMissionText } from './machine-custom-draft.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { customBuildArea, isCustomBuildArea } from './machine-custom-build-area.ts';
import { isCustomTickLimit } from './machine-custom-time.ts';
import { parseCustomJson } from './machine-custom-json.ts';
import { decodeCustomInventory } from './machine-custom-inventory.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';
import { decodePlayerReveal } from './machine-custom-reveal.ts';
import { customLineageField } from './machine-custom-lineage.ts';
import { levelConnections } from './machine-custom-connections.ts';
import { customError } from './machine-custom-error.ts';

function invalid(): never {
  throw customError('file');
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
  const inventory = decodeCustomInventory(level.inventory, budget);
  let goals;
  try {
    const [first, ...extras] = decodePlayerGoals(level.goals, initial.parts);
    goals = [requirePart(first!, (level.goals as Goal[])[0]!.via, inventory), ...extras];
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
      inventory,
      ...connections,
    },
    ...reveal,
  };
  if (!matchesMissionValue(value, challenge)) invalid();
  return challenge;
}

export function parsePlayerChallenge(raw: string): PlayerChallenge {
  const value = parseCustomJson(raw);
  return decodePlayerChallenge(value);
}
