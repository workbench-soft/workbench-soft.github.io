import { PARTS, WORLD, type Blueprint } from './machine.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { missionIssue } from './machine-mission-validation.ts';
import { CUSTOM_DRAFT_TICK_LIMIT, customTickLimit } from './machine-custom-time.ts';
import { customBuildArea, requireCustomBuildPositions, type CustomBuildArea } from './machine-custom-build-area.ts';
import { customDraftStock, type CustomStock } from './machine-custom-stock.ts';
import { draftFields, type AuthoredFields, type DraftFields } from './machine-custom-draft-fields.ts';
export { draftFieldsFrom } from './machine-custom-draft-fields.ts';
import { customExtraGoalIds, customExtraGoals, deliverGoal, type CustomExtraGoal } from './machine-custom-goals.ts';

export type CustomDraftOptions = DraftFields & {
  buildArea?: CustomBuildArea;
  stock?: CustomStock;
  extraGoals?: readonly CustomExtraGoal[];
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
  if ((required && !text) || text.length > limit || hasControl) throw Error('Enter valid mission text.');
  return text;
}

// Connection-free delivery drafts only; never mutate a live room or infer a published identity.
export function createCustomDraft(design: Blueprint, options: CustomDraftOptions): PrivateMissionDraft {
  const maxTicks = customTickLimit(options.maxTicks);
  const buildArea = customBuildArea(options.buildArea);
  if (options.sourceRevisionId !== undefined && !isCustomRevisionId(options.sourceRevisionId))
    throw Error('Invalid source revision attribution.');
  if (!isBlueprint(design) || design.links.length)
    throw Error('Use a valid workshop without connections for this draft format.');
  if (design.parts.some(hasMechanicalSettings)) throw Error('Use default mechanical settings for this mission.');
  const target = design.parts.find((part) => part.id === options.targetId);
  if (!target || PARTS[target.kind].fixed || PARTS[target.kind].category !== 'Payload')
    throw Error('Choose a loose payload as the delivery target.');
  const extraIds = customExtraGoalIds(design, target.id, options.extraGoals);
  const locked = new Set([...options.lockedIds, target.id, ...extraIds]);
  if ([...locked].some((id) => !design.parts.some((part) => part.id === id)))
    throw Error('A starting part is missing from the captured workshop.');
  if (![options.x, options.y].every((value) => Number.isFinite(value) && Math.abs(value) <= WORLD))
    throw Error('Enter a destination within the workshop bounds.');
  const initial = [];
  const solution = [];
  const ids = new Map<string, string>();
  for (const [index, part] of design.parts.entries()) {
    const fixed = locked.has(part.id);
    const id = (fixed ? 'challenge-' : 'solution-') + index;
    const next = { ...copyPart(part), id };
    ids.set(part.id, id);
    if (fixed) initial.push(next);
    else solution.push(next);
  }
  if (!solution.length) throw Error('Leave at least one part for the player to place.');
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
        deliverGoal(ids.get(target.id) ?? '', options.x, options.y),
        ...customExtraGoals(design, ids, options.extraGoals),
      ],
      inventory: stock.inventory,
      budget: stock.budget,
    },
    solution,
  };
  const issue = missionIssue(draft);
  if (issue) throw Error(issue);
  return { ...draft, ...draftFields(options) };
}
