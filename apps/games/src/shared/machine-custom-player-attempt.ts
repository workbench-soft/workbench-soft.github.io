import type { Part } from './machine.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { solveCustomLevel } from './machine-custom-draft-verify.ts';
import { playerDesign } from './machine-custom-player-design.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import type { ReferenceWire } from './machine-puzzle-builder.ts';

export async function runPlayerAttempt(
  input: unknown,
  placed: readonly Part[],
  signal?: AbortSignal,
  wires: readonly ReferenceWire[] = [],
) {
  signal?.throwIfAborted();
  const challenge = decodePlayerChallenge(input);
  const design = playerDesign(challenge, placed, wires);
  const initial = playerDesign(challenge, []);
  const issue = mechanicalRunIssue(initial, -1) ?? mechanicalRunIssue(design, -1);
  if (issue) throw Error(issue);
  if ((await solveCustomLevel(challenge.level, initial, signal, challenge.maxTicks)) !== undefined)
    return { kind: 'trivial' } as const;
  const ticks = await solveCustomLevel(challenge.level, design, signal, challenge.maxTicks);
  signal?.throwIfAborted();
  return ticks === undefined ? ({ kind: 'unsolved' } as const) : ({ kind: 'solved', ticks } as const);
}
