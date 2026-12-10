import { authoredAt } from './machine-authored.ts';
import type { Authored } from './machine-puzzle-builder.ts';
import { missionRevision, referenceMissionContract } from './machine-mission-contract.ts';
import { validReferenceWire } from './machine-reference-wire.ts';
import { applyEdit } from './machine-commands.ts';
import { getLevel, levelBlueprint, locked } from './machine-levels.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { advanceRun, createRun } from './machine-run-lifecycle.ts';
import { prepareSpace } from './spatial/rapier-load.ts';
import { completedGoals } from './machine-objectives.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';
import { physicsCombinedEpisodeTrace, physicsEpisodeTrace } from './machine-physics-events.ts';
import { requiresLowSignalEvidence } from './machine-low-signal-trace.ts';
import { requiresPowerEvidence } from './machine-power-trace.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';
import { referenceInputPlayer } from './machine-reference-inputs.ts';

export const REFERENCE_TICK_LIMIT = 900;

export async function verifyReference(id: number, input: Authored, maxTicks = REFERENCE_TICK_LIMIT) {
  // Hash and simulate the same immutable-by-ownership input across async digests.
  const puzzle = structuredClone(input);
  const current = getLevel(id);
  if (!current) throw Error('Unknown reference mission');
  const contract = await referenceMissionContract(id, puzzle);
  const publishedRevision = await missionRevision({ level: current, solution: [] });
  if (contract.missionRevision !== publishedRevision) throw Error('Reference mission rules do not match published ID');
  if (!Number.isInteger(maxTicks) || maxTicks < 1 || maxTicks > MAX_RUN_TICKS) throw Error('Invalid reference budget');
  const design = levelBlueprint(id);
  for (const part of puzzle.solution) {
    // A locked part in a recipe is an adjustable one: it moves, it is not added.
    if (!applyEdit(design, id, { t: locked(part.id) ? 'edit' : 'put', part }))
      throw Error('Invalid reference part ' + part.id);
  }
  let linkIndex = 0;
  for (const wire of puzzle.solutionWires ?? []) {
    if (!validReferenceWire(wire, design.parts)) throw Error('Invalid reference connection');
    const [from, to, targetPort] = wire;
    if (!applyEdit(design, id, { t: 'link', from, to, targetPort }, () => 'reference-' + ++linkIndex))
      throw Error('Invalid reference link ' + from + ' to ' + to);
  }
  const issue = mechanicalRunIssue(design, id);
  if (issue) throw Error(issue);
  await prepareSpace(design);
  const live = createRun(design);
  const inputs = referenceInputPlayer(puzzle.solutionEvents, design.parts);
  let tick = 0;
  let won = false;
  while (tick < maxTicks && !won) {
    inputs(live, tick);
    tick++;
    won = advanceRun(live, design, id);
  }
  const power = puzzle.level.goals.some((goal) => requiresPowerEvidence(goal.evidence));
  const combined = power || puzzle.level.goals.some((goal) => requiresLowSignalEvidence(goal.evidence));
  const trace = combined ? physicsCombinedEpisodeTrace(live, power) : physicsEpisodeTrace(live);
  return {
    ...contract,
    tick,
    won,
    completedGoals: completedGoals(live),
    resources: physicsResourceUsage(live),
    traceTruncated: trace.truncated,
    recentEvents: trace.events.slice(-16),
    // Failed references carry a complete bounded replay recipe, not just poses.
    ...(won
      ? {}
      : {
          counterexample: {
            blueprint: design,
            tick,
            trace,
            ...(puzzle.solutionEvents?.length
              ? { switchEvents: puzzle.solutionEvents.filter((event) => event.tick < tick) }
              : {}),
          },
        }),
    finalPoses: live.map(({ id: partId, x, y, a, vx, vy, spin }) => ({ partId, x, y, a, vx, vy, spin })),
  };
}

export async function verifyAuthoredReference(id: number, maxTicks = REFERENCE_TICK_LIMIT) {
  const puzzle = authoredAt(id);
  if (!puzzle) throw Error('Unknown authored mission');
  return verifyReference(id, puzzle, maxTicks);
}
