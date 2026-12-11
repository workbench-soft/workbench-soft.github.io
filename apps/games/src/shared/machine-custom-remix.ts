import { createCustomDraft } from './machine-custom-draft.ts';
import type { PrivateMissionEditor } from './machine-custom-draft-import.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { playerDesign } from './machine-custom-player-attempt.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import type { Part } from './machine.ts';
import { customStockOverride } from './machine-custom-stock.ts';
import { CUSTOM_DRAFT_TICK_LIMIT } from './machine-custom-time.ts';
import { extraGoalsFromLevel } from './machine-custom-goals.ts';
import type { ReferenceWire } from './machine-puzzle-builder.ts';
import { connectionOverride, connectionUse, levelConnections } from './machine-custom-connections.ts';

// The source ID comes from the digest-checked editor link response.
// The new reference comes exclusively from the recipient's construction.
export function remixCustomMission(
  input: unknown,
  sourceRevisionId: string,
  placed: readonly Part[],
  wires: readonly ReferenceWire[] = [],
): PrivateMissionEditor {
  if (!isCustomRevisionId(sourceRevisionId)) throw Error('Invalid source revision attribution.');
  const challenge = decodePlayerChallenge(input);
  if (!placed.length) throw Error('Build at least one part of your own before creating a remix.');
  const design = playerDesign(challenge, placed, wires);
  const { level } = challenge;
  const goal = level.goals[0];
  const extraGoals = extraGoalsFromLevel(level.goals);
  const goalIds = new Set(level.goals.map((entry) => entry.id));
  const stock = customStockOverride(placed, { budget: level.budget, inventory: level.inventory });
  const options = {
    sourceRevisionId,
    ...(stock ? { stock } : {}),
    ...connectionOverride(connectionUse(design.links), levelConnections(level)),
    ...(extraGoals ? { extraGoals } : {}),
    ...(challenge.buildArea ? { buildArea: challenge.buildArea } : {}),
    ...(challenge.maxTicks !== CUSTOM_DRAFT_TICK_LIMIT ? { maxTicks: challenge.maxTicks } : {}),
    title: ('Remix: ' + level.title).slice(0, 80),
    description: level.description,
    hint: '',
    targetId: goal.id,
    lockedIds: level.parts.filter((part) => !goalIds.has(part.id)).map((part) => part.id),
    x: goal.x,
    y: goal.y,
  };
  createCustomDraft(design, options);
  return { design, options };
}
