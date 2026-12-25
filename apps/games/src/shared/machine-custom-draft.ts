import { PARTS, WORLD, type Blueprint, type Kind } from './machine.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { hasMechanicalSettings } from './machine-part-settings.ts';
import { splitCustomDesign } from './machine-custom-reference.ts';
import type { CustomConnections } from './machine-custom-connections.ts';
import { missionIssue } from './machine-mission-validation.ts';
import { CUSTOM_DRAFT_TICK_LIMIT, customTickLimit } from './machine-custom-time.ts';
import { customBuildArea, requireCustomBuildPositions, type CustomBuildArea } from './machine-custom-build-area.ts';
import { customDraftStock, type CustomStock } from './machine-custom-stock.ts';
import { draftFields, type AuthoredFields, type DraftFields } from './machine-custom-draft-fields.ts';
export { draftFieldsFrom } from './machine-custom-draft-fields.ts';
import { customExtraGoalIds, customExtraGoals, deliverGoal, type CustomExtraGoal } from './machine-custom-goals.ts';
import { objectiveError } from './machine-custom-goals.ts';
import { requirePart } from './machine-custom-required-part.ts';
import { customError } from './machine-custom-error.ts';

export type CustomDraftOptions = DraftFields & {
  buildArea?: CustomBuildArea;
  stock?: CustomStock;
  connections?: CustomConnections;
  extraGoals?: readonly CustomExtraGoal[];
  requiredKind?: Kind;
  sourceRevisionId?: string;
  maxTicks?: number;
  title: string;
  description: string;
  hint: string;
  targetId: string;
  lockedIds: readonly string[];
  x: number;
  y: number;
};
export type PrivateMissionDraft = AuthoredFields & {
  schemaVersion: 1;
  visibility: 'private';
  buildArea?: CustomBuildArea;
  sourceRevisionId?: string;
  maxTicks?: number;
};

export function customMissionText(value: string, limit: number, required = true) {
  const text = value.trim();
  const hasControl = Array.from(text).some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 || code === 127;
  });
  if ((required && !text) || text.length > limit || hasControl) throw customError('text');
  return text;
}

// Delivery drafts only; never mutate a live room or infer a published identity.
export function createCustomDraft(design: Blueprint, options: CustomDraftOptions): PrivateMissionDraft {
  const maxTicks = customTickLimit(options.maxTicks);
  const buildArea = customBuildArea(options.buildArea);
  if (options.sourceRevisionId !== undefined && !isCustomRevisionId(options.sourceRevisionId))
    throw customError('source');
  if (!isBlueprint(design)) throw customError('workshop');
  if (design.parts.some(hasMechanicalSettings)) throw customError('settings');
  const target = design.parts.find((part) => part.id === options.targetId);
  if (!target || PARTS[target.kind].fixed || PARTS[target.kind].category !== 'Payload') throw customError('payload');
  const extraIds = customExtraGoalIds(design, target.id, options.extraGoals);
  const locked = new Set([...options.lockedIds, target.id, ...extraIds]);
  if ([...locked].some((id) => !design.parts.some((part) => part.id === id))) throw objectiveError('missing');
  if (![options.x, options.y].every((value) => Number.isFinite(value) && Math.abs(value) <= WORLD))
    throw objectiveError('destination');
  const split = splitCustomDesign(design, locked, options.connections);
  const { initial, solution, ids, connections } = split;
  if (!solution.length) throw customError('placeOne');
  requireCustomBuildPositions(buildArea, solution);
  const stock = customDraftStock(solution, initial.length, options.stock);
  const draft: PrivateMissionDraft = {
    schemaVersion: 1,
    visibility: 'private',
    ...(buildArea ? { buildArea } : {}),
    ...(maxTicks !== CUSTOM_DRAFT_TICK_LIMIT ? { maxTicks } : {}),
    ...(options.sourceRevisionId ? { sourceRevisionId: options.sourceRevisionId } : {}),
    level: {
      title: customMissionText(options.title, 80),
      description: customMissionText(options.description, 400),
      hint: customMissionText(options.hint, 200, false),
      parts: initial,
      goals: [
        requirePart(deliverGoal(ids.get(target.id) ?? '', options.x, options.y), options.requiredKind, stock.inventory),
        ...customExtraGoals(design, ids, options.extraGoals),
      ],
      inventory: stock.inventory,
      budget: stock.budget,
      ...connections,
    },
    solution,
    ...split.reference,
  };
  const issue = missionIssue(draft);
  if (issue) throw Error(issue);
  return { ...draft, ...draftFields(options) };
}
