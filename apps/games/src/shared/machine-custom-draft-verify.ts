import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { bindLevelTerrain } from './machine-terrain-physics.ts';
import { bindWorldConditions } from './machine-world-conditions.ts';
import { contacted } from './machine-contacts.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import type { Level } from './machine-level-types.ts';
import type { PrivateMissionDraft } from './machine-custom-draft.ts';

import { customDraftStock } from './machine-custom-stock.ts';
import { customLinks, levelConnections } from './machine-custom-connections.ts';
import { customBuildArea, requireCustomBuildPositions } from './machine-custom-build-area.ts';
import { CUSTOM_DRAFT_TICK_LIMIT, customTickLimit } from './machine-custom-time.ts';
export { CUSTOM_DRAFT_TICK_LIMIT };

export async function solveCustomLevel(
  level: Level,
  design: Blueprint,
  signal?: AbortSignal,
  maxTicks = CUSTOM_DRAFT_TICK_LIMIT,
) {
  const limit = customTickLimit(maxTicks);
  const live = bodies(design);
  bindLevelTerrain(live, level);
  bindWorldConditions(live, level);
  for (let tick = 0; tick <= limit; tick++) {
    signal?.throwIfAborted();
    if (evaluateLevelGoals(level, live, (id, kind) => contacted(live, id, kind))) return tick;
    if (tick === limit) break;
    step(live, design.links);
    if ((tick + 1) % 60 === 0) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  return undefined;
}

// A local check is not a publication receipt.
export async function verifyCustomDraft(input: PrivateMissionDraft, signal?: AbortSignal) {
  const draft = structuredClone(input);
  const limit = customTickLimit(draft.maxTicks);
  requireCustomBuildPositions(customBuildArea(draft.buildArea), draft.solution);
  customDraftStock(draft.solution, draft.level.parts.length, {
    budget: draft.level.budget,
    inventory: draft.level.inventory,
  });
  const initial = { parts: draft.level.parts, links: [] };
  const parts = [...draft.level.parts, ...draft.solution];
  const budget = levelConnections(draft.level);
  const reference = { parts, links: customLinks(parts, draft.solutionWires ?? [], budget) };
  const issue = mechanicalRunIssue(reference, -1);
  if (issue) throw Error(issue);
  if ((await solveCustomLevel(draft.level, initial, signal, limit)) !== undefined) return { kind: 'trivial' } as const;
  const ticks = await solveCustomLevel(draft.level, reference, signal, limit);
  return ticks === undefined ? ({ kind: 'unsolved' } as const) : ({ kind: 'solved', ticks } as const);
}
