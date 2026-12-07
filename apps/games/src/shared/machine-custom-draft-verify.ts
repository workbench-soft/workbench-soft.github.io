import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import type { Level } from './machine-level-types.ts';
import type { PrivateMissionDraft } from './machine-custom-draft.ts';

export const CUSTOM_DRAFT_TICK_LIMIT = 900;

export async function solveCustomLevel(level: Level, design: Blueprint, signal?: AbortSignal) {
  const live = bodies(design);
  for (let tick = 0; tick <= CUSTOM_DRAFT_TICK_LIMIT; tick++) {
    signal?.throwIfAborted();
    if (evaluateLevelGoals(level, live)) return tick;
    if (tick === CUSTOM_DRAFT_TICK_LIMIT) break;
    step(live, design.links);
    if ((tick + 1) % 60 === 0) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  return undefined;
}

// A local check is not a publication receipt.
export async function verifyCustomDraft(input: PrivateMissionDraft, signal?: AbortSignal) {
  const draft = structuredClone(input);
  const initial = { parts: draft.level.parts, links: [] };
  const reference = { parts: [...draft.level.parts, ...draft.solution], links: [] };
  const issue = mechanicalRunIssue(reference, -1);
  if (issue) throw Error(issue);
  if ((await solveCustomLevel(draft.level, initial, signal)) !== undefined) return { kind: 'trivial' } as const;
  const ticks = await solveCustomLevel(draft.level, reference, signal);
  return ticks === undefined ? ({ kind: 'unsolved' } as const) : ({ kind: 'solved', ticks } as const);
}
