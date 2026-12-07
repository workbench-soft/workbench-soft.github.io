import { LIMIT, type Blueprint } from './machine.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart } from './machine-part-settings.ts';
import { createCustomDraft, type CustomDraftOptions } from './machine-custom-draft.ts';

export const PRIVATE_MISSION_BYTES = 256 * 1024;
export type PrivateMissionEditor = { design: Blueprint; options: CustomDraftOptions };

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

// Walk the canonical, bounded shape, never arbitrary nested fields from the file.
function matches(value: unknown, expected: unknown): boolean {
  if (Array.isArray(expected))
    return Array.isArray(value) && value.length === expected.length && expected.every((v, i) => matches(value[i], v));
  if (record(expected))
    return (
      record(value) &&
      Object.keys(value).length === Object.keys(expected).length &&
      Object.entries(expected).every(([key, v]) => Object.hasOwn(value, key) && matches(value[key], v))
    );
  return value === expected;
}

function invalid(): never {
  throw Error('Invalid or unsupported private delivery mission.');
}

// Only the existing connection-free v1 authoring format is supported. Rebuild
// the source order from its generated IDs and validate by re-creating the draft.
export function reopenPrivateMission(value: unknown): PrivateMissionEditor {
  if (!record(value) || value.schemaVersion !== 1 || value.visibility !== 'private') invalid();
  const level = value.level;
  const solution = value.solution;
  if (!record(level) || !Array.isArray(level.parts) || !Array.isArray(solution)) invalid();
  if (level.parts.length + solution.length > LIMIT) invalid();
  const captured = { parts: [...level.parts, ...solution], links: [] };
  if (!isBlueprint(captured)) invalid();
  const goal = Array.isArray(level.goals) && level.goals.length === 1 ? level.goals[0] : undefined;
  if (
    !record(goal) ||
    goal.kind !== 'deliver' ||
    typeof goal.id !== 'string' ||
    typeof goal.x !== 'number' ||
    typeof goal.y !== 'number' ||
    typeof level.title !== 'string' ||
    typeof level.description !== 'string' ||
    typeof level.hint !== 'string'
  )
    invalid();
  const parts = captured.parts
    .map(copyPart)
    .toSorted((a, b) => Number(a.id.split('-')[1]) - Number(b.id.split('-')[1]));
  if (parts.some((part, i) => part.id !== 'challenge-' + i && part.id !== 'solution-' + i)) invalid();
  const design: Blueprint = { parts, links: [] };
  const options: CustomDraftOptions = {
    title: level.title,
    description: level.description,
    hint: level.hint,
    targetId: goal.id,
    lockedIds: parts.filter((part) => part.id.startsWith('challenge-') && part.id !== goal.id).map((part) => part.id),
    x: goal.x,
    y: goal.y,
  };
  if (!matches(value, createCustomDraft(design, options))) invalid();
  return { design, options };
}

export function parsePrivateMission(raw: string): PrivateMissionEditor {
  if (new TextEncoder().encode(raw).length > PRIVATE_MISSION_BYTES) throw Error('Private mission file is too large.');
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw Error('Invalid private mission JSON.');
  }
  return reopenPrivateMission(value);
}
