import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { LIMIT, type Blueprint } from './machine.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart } from './machine-part-settings.ts';
import { createCustomDraft, draftFieldsFrom, type CustomDraftOptions } from './machine-custom-draft.ts';
import { isCustomBuildArea } from './machine-custom-build-area.ts';
import { customDraftStock, customStockOverride } from './machine-custom-stock.ts';
import { isCustomTickLimit } from './machine-custom-time.ts';
import { extraGoalsFromLevel } from './machine-custom-goals.ts';
import { connectionOverride, connectionUse, customLinks, levelConnections } from './machine-custom-connections.ts';

export const PRIVATE_MISSION_BYTES = 256 * 1024;
export type PrivateMissionEditor = { design: Blueprint; options: CustomDraftOptions };

function invalid(): never {
  throw Error('Invalid or unsupported private delivery mission.');
}

// Only the v1 authoring format is supported. Rebuild
// the source order from its generated IDs and validate by re-creating the draft.
export function reopenPrivateMission(value: unknown): PrivateMissionEditor {
  if (!isMissionRecord(value) || value.schemaVersion !== 1 || value.visibility !== 'private') invalid();
  const { buildArea, maxTicks, sourceRevisionId, level, solution } = value;
  if (buildArea !== undefined && !isCustomBuildArea(buildArea)) invalid();
  if (maxTicks !== undefined && !isCustomTickLimit(maxTicks)) invalid();
  if (sourceRevisionId !== undefined && !isCustomRevisionId(sourceRevisionId)) invalid();
  if (!isMissionRecord(level) || !Array.isArray(level.parts) || !Array.isArray(solution)) invalid();
  if (level.parts.length + solution.length > LIMIT) invalid();
  const captured = { parts: [...level.parts, ...solution], links: [] };
  if (!isBlueprint(captured)) invalid();
  const goal = Array.isArray(level.goals) && level.goals.length >= 1 ? level.goals[0] : undefined;
  if (
    !isMissionRecord(goal) ||
    goal.kind !== 'deliver' ||
    typeof goal.id !== 'string' ||
    typeof goal.x !== 'number' ||
    typeof goal.y !== 'number' ||
    typeof level.title !== 'string' ||
    typeof level.description !== 'string' ||
    typeof level.hint !== 'string'
  )
    invalid();
  let extraGoals;
  try {
    extraGoals = extraGoalsFromLevel(level.goals as unknown[]);
  } catch {
    invalid();
  }
  const goalIds = new Set([goal.id, ...(extraGoals ?? []).map((extra) => extra.partId)]);
  const parts = captured.parts
    .map(copyPart)
    .toSorted((a, b) => Number(a.id.split('-')[1]) - Number(b.id.split('-')[1]));
  if (parts.some((part, i) => part.id !== 'challenge-' + i && part.id !== 'solution-' + i)) invalid();
  const links = customLinks(parts, value.solutionWires ?? []);
  const design: Blueprint = { parts, links };
  const reference = parts.filter((part) => part.id.startsWith('solution-'));
  let stock;
  try {
    stock = customStockOverride(
      reference,
      customDraftStock(reference, parts.length - reference.length, {
        budget: level.budget,
        inventory: level.inventory,
      }),
    );
  } catch {
    invalid();
  }
  const options: CustomDraftOptions = {
    ...(stock ? { stock } : {}),
    ...(extraGoals ? { extraGoals } : {}),
    ...(buildArea ? { buildArea } : {}),
    ...(maxTicks !== undefined ? { maxTicks } : {}),
    ...(sourceRevisionId ? { sourceRevisionId } : {}),
    ...draftFieldsFrom(value),
    ...connectionOverride(connectionUse(links), levelConnections(level)),
    title: level.title,
    description: level.description,
    hint: level.hint,
    targetId: goal.id,
    lockedIds: parts.filter((part) => part.id.startsWith('challenge-') && !goalIds.has(part.id)).map((part) => part.id),
    x: goal.x,
    y: goal.y,
  };
  if (!matchesMissionValue(value, createCustomDraft(design, options))) invalid();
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
