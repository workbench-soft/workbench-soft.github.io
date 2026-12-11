import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { reopenPrivateMission } from '../src/shared/machine-custom-draft-import.ts';
import { decodePlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { isMissionRecord, matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { playerChallengeFromDraft, type PlayerChallenge } from '../src/shared/machine-custom-player.ts';
import { mechanicalRunIssue } from '../src/shared/machine-run-validation.ts';
import { playerDesign, runPlayerAttempt } from '../src/shared/machine-custom-player-attempt.ts';
import { digest } from '../src/shared/machine-mission-rule-digest.ts';
import type { Part } from '../src/shared/machine.ts';
import { objectiveError } from '../src/shared/machine-custom-goals.ts';
import type { ReferenceWire } from '../src/shared/machine-puzzle-builder.ts';

export type CustomRevision = {
  schemaVersion: 1;
  revisionId: string;
  challenge: PlayerChallenge;
};
export type CustomReference = {
  schemaVersion: 1;
  revisionId: string;
  placed: Part[];
  wires?: ReferenceWire[];
  ticks: number;
  referenceHash: string;
};

export class InvalidCustomSubmission extends Error {}

function canonicalSubmission(input: unknown) {
  if (
    !isMissionRecord(input) ||
    input.schemaVersion !== 1 ||
    Object.keys(input).length !== 3 ||
    !Object.hasOwn(input, 'draft') ||
    !Object.hasOwn(input, 'attempt')
  )
    throw Error('Invalid custom publication submission.');
  const { design, options } = reopenPrivateMission(input.draft);
  const draft = createCustomDraft(design, options);
  const challenge = playerChallengeFromDraft(draft);
  const attempt = decodePlayerAttempt(input.attempt);
  if (!matchesMissionValue(attempt.challenge, challenge))
    throw Error('Player attempt belongs to another mission revision.');
  const issue =
    mechanicalRunIssue(playerDesign(challenge, []), -1) ??
    mechanicalRunIssue(playerDesign(challenge, attempt.placed, attempt.wires), -1);
  if (issue) throw Error(issue);
  return { challenge, attempt };
}

// A solution the author shares with players must itself complete the mission.
async function requireSharedSolution(challenge: PlayerChallenge, signal?: AbortSignal) {
  if (!challenge.solution) return;
  let shared;
  try {
    shared = await runPlayerAttempt(challenge, challenge.solution, signal, challenge.solutionWires);
  } catch {
    shared = undefined;
  }
  signal?.throwIfAborted();
  if (shared?.kind !== 'solved') throw new InvalidCustomSubmission(objectiveError('solution').message);
}

// Server-only. Client results or credentials are not inputs.
export async function verifyCustomPublication(input: unknown, signal?: AbortSignal) {
  signal?.throwIfAborted();
  let submission;
  try {
    submission = canonicalSubmission(input);
  } catch (error) {
    throw new InvalidCustomSubmission(
      error instanceof Error ? error.message : 'Invalid custom publication submission.',
    );
  }
  const { challenge, attempt } = submission;
  const result = await runPlayerAttempt(challenge, attempt.placed, signal, attempt.wires);
  signal?.throwIfAborted();
  if (result.kind !== 'solved') return result;
  await requireSharedSolution(challenge, signal);
  const revisionId = await digest(challenge);
  const revision: CustomRevision = { schemaVersion: 1, revisionId, challenge };
  const wires = attempt.wires ? { wires: attempt.wires } : {};
  const proof = { revisionId, placed: attempt.placed, ...wires, ticks: result.ticks };
  const reference: CustomReference = { schemaVersion: 1, ...proof, referenceHash: await digest(proof) };
  signal?.throwIfAborted();
  return { kind: 'verified', revision, reference } as const;
}
