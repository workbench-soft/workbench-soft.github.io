import type { Blueprint } from './machine.ts';
import { getLevel } from './machine-levels.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { advanceRun, createRun } from './machine-run-lifecycle.ts';
import { physicsCombinedEpisodeTrace, physicsEpisodeTrace } from './machine-physics-events.ts';
import { requiresLowSignalEvidence } from './machine-low-signal-trace.ts';
import { requiresPowerEvidence } from './machine-power-trace.ts';
import { REFERENCE_TICK_LIMIT } from './machine-reference-verification.ts';
import { v2Seed } from './machine-v2-id.ts';

export function checkV2TickBudget(maxTicks: number) {
  if (!Number.isSafeInteger(maxTicks) || maxTicks < 1 || maxTicks > REFERENCE_TICK_LIMIT)
    throw Error('Invalid V2 validation tick budget');
}

// No wall-clock deadline can alter a seed's meaning. Every run has a fixed tick bound.
export function simulateV2Design(id: number, design: Blueprint, maxTicks: number) {
  v2Seed(id);
  checkV2TickBudget(maxTicks);
  const issue = mechanicalRunIssue(design, id);
  if (issue) return { won: false, tick: 0, traceTruncated: false, issue };
  const live = createRun(design);
  let tick = 0;
  let won = false;
  while (tick < maxTicks && !won) {
    tick++;
    won = advanceRun(live, design, id);
  }
  const goals = getLevel(id)!.goals;
  const power = goals.some((goal) => requiresPowerEvidence(goal.evidence));
  const combined = power || goals.some((goal) => requiresLowSignalEvidence(goal.evidence));
  const trace = combined ? physicsCombinedEpisodeTrace(live, power) : physicsEpisodeTrace(live);
  const finalPoses = live.map(({ id: partId, x, y, a, vx, vy, spin }) => ({ partId, x, y, a, vx, vy, spin }));
  return { won, tick, traceTruncated: trace.truncated, trace, finalPoses };
}
