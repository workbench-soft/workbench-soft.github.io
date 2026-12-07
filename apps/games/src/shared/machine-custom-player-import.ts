import { LIMIT, PARTS, WORLD, type Kind } from './machine.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { customMissionText } from './machine-custom-draft.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { CUSTOM_DRAFT_TICK_LIMIT } from './machine-custom-draft-verify.ts';
import { PRIVATE_MISSION_BYTES } from './machine-custom-draft-import.ts';
import type { Inventory } from './machine-level-types.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';

function invalid(): never {
  throw Error('Invalid or unsupported player challenge.');
}

function inventoryOf(value: unknown, budget: number): Inventory {
  if (!isMissionRecord(value)) invalid();
  const inventory: Inventory = {};
  let total = 0;
  for (const [kind, count] of Object.entries(value)) {
    if (
      !Object.hasOwn(PARTS, kind) ||
      typeof count !== 'number' ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > budget
    )
      invalid();
    inventory[kind as Kind] = count;
    total += count;
  }
  if (total !== budget) invalid();
  return inventory;
}

export function decodePlayerChallenge(value: unknown): PlayerChallenge {
  if (
    !isMissionRecord(value) ||
    value.schemaVersion !== 1 ||
    value.kind !== 'kinetic-player-challenge' ||
    value.engine !== REPLAY_ENGINE ||
    value.maxTicks !== CUSTOM_DRAFT_TICK_LIMIT
  )
    invalid();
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
  const goal = Array.isArray(level.goals) && level.goals.length === 1 ? level.goals[0] : undefined;
  if (!isMissionRecord(goal) || typeof goal.id !== 'string' || goal.kind !== 'deliver' || goal.maxSpeed !== 35)
    invalid();
  const { x, y } = goal;
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) invalid();
  if (Math.abs(x) > WORLD || Math.abs(y) > WORLD) invalid();
  const target = initial.parts.find((part) => part.id === goal.id);
  if (!target || PARTS[target.kind].fixed || PARTS[target.kind].category !== 'Payload') invalid();
  const challenge: PlayerChallenge = {
    schemaVersion: 1,
    ...(sourceRevisionId ? { sourceRevisionId } : {}),
    kind: 'kinetic-player-challenge',
    engine: REPLAY_ENGINE,
    maxTicks: CUSTOM_DRAFT_TICK_LIMIT,
    level: {
      title: customMissionText(level.title, 80),
      description: customMissionText(level.description, 400),
      parts: initial.parts.map(copyPart),
      goals: [{ id: goal.id, kind: 'deliver', x, y, maxSpeed: 35 }],
      budget,
      inventory: inventoryOf(level.inventory, budget),
    },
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
