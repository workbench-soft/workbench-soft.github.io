import { authoredMissionIssue } from './machine-authored-validation.ts';
import { generateV2 } from './machine-v2-generator.ts';
import { verifyReference, REFERENCE_TICK_LIMIT } from './machine-reference-verification.ts';
import { v2ReferenceDesign } from './machine-v2-design.ts';
import { v2AdversarialCases, type V2Case } from './machine-v2-adversarial.ts';
import { checkV2TickBudget, simulateV2Design } from './machine-v2-simulation.ts';
import { v2PlayerRecipe } from './machine-v2-player-recipe.ts';
import type { Blueprint } from './machine.ts';

const perturbations = [
  [2, 0],
  [-2, 0],
  [0, 2],
  [0, -2],
] as const;
type CaseResult = {
  name: string;
  passed: boolean;
  won: boolean;
  tick: number;
  error?: string;
  counterexample?: { blueprint: Blueprint } & ReturnType<typeof simulateV2Design>;
};

function checkCase(id: number, candidate: V2Case, maxTicks: number): CaseResult {
  try {
    const result = simulateV2Design(id, candidate.design, maxTicks);
    const passed = result.won === candidate.expectedWin && !result.traceTruncated;
    return {
      name: candidate.name,
      passed,
      won: result.won,
      tick: result.tick,
      ...(passed ? {} : { counterexample: { blueprint: candidate.design, ...result } }),
    };
  } catch (error) {
    return {
      name: candidate.name,
      passed: false,
      won: false,
      tick: 0,
      error: String(error),
      counterexample: { blueprint: candidate.design, won: false, tick: 0, traceTruncated: false, issue: String(error) },
    };
  }
}

// This offline/server job never runs in the editor's UI thread. It proves a bounded
// reference and tests explicit counterexamples; it is not a general puzzle solver.
export async function validateV2(id: number, maxTicks = REFERENCE_TICK_LIMIT) {
  checkV2TickBudget(maxTicks);
  const puzzle = generateV2(id);
  const issue = authoredMissionIssue(puzzle);
  if (issue) throw Error('Invalid V2 mission: ' + issue);
  const reference = await verifyReference(id, puzzle, maxTicks);
  const design = v2ReferenceDesign(id, puzzle);
  const candidates = v2AdversarialCases(id, design);
  candidates.push({
    name: 'player-creation-order',
    expectedWin: true,
    design: v2ReferenceDesign(id, v2PlayerRecipe(puzzle)),
  });
  const cases = candidates.map((candidate) => checkCase(id, candidate, maxTicks));
  const replay = simulateV2Design(id, design, maxTicks);
  const deterministic =
    replay.won &&
    !replay.traceTruncated &&
    replay.tick === reference.tick &&
    JSON.stringify(replay.finalPoses) === JSON.stringify(reference.finalPoses) &&
    JSON.stringify(replay.trace?.events.slice(-16)) === JSON.stringify(reference.recentEvents);
  cases.unshift({
    name: 'deterministic-replay',
    passed: deterministic,
    won: replay.won,
    tick: replay.tick,
    ...(deterministic ? {} : { counterexample: { blueprint: design, ...replay } }),
  });
  for (const [dx, dy] of perturbations) {
    const name = 'placement:' + dx + ':' + dy;
    try {
      cases.push(checkCase(id, { name, design: v2ReferenceDesign(id, puzzle, dx, dy), expectedWin: true }, maxTicks));
    } catch (error) {
      cases.push({ name, passed: false, won: false, tick: 0, error: String(error) });
    }
  }
  return {
    schemaVersion: 1 as const,
    ...puzzle.metadata,
    maxTicks,
    reference,
    verified: reference.won && !reference.traceTruncated && deterministic && cases.every((item) => item.passed),
    cases,
  };
}
