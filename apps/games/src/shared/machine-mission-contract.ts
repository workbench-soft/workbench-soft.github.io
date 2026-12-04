import { authoredAt } from './machine-authored.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { partSignature } from './machine-part-settings.ts';
import type { Authored } from './machine-puzzle-builder.ts';
import { digest, hashMissionRules } from './machine-mission-rule-digest.ts';

export const MISSION_CONTRACT_VERSION = 1;

export async function missionRevision(puzzle: Authored): Promise<string> {
  return hashMissionRules(puzzle.level);
}

export async function referenceMissionContract(id: number, puzzle: Authored) {
  // Capture the recipe before yielding to Web Crypto. A caller must not be
  // able to mix one mission revision with another recipe revision.
  const parts = puzzle.solution.map(partSignature);
  const links = (puzzle.solutionWires ?? []).map((wire) => [...wire]);
  const events = puzzle.solutionEvents?.map(({ tick, partId, on }) => ({ tick, partId, on }));
  const revision = await missionRevision(puzzle);
  const reference = await digest({ revision, parts, links, ...(events?.length ? { events } : {}) });
  return {
    schemaVersion: MISSION_CONTRACT_VERSION,
    missionId: id,
    missionRevision: revision,
    referenceRevision: reference,
    solverVersion: REPLAY_ENGINE,
  } as const;
}

export async function authoredMissionContract(id: number) {
  const puzzle = authoredAt(id);
  return puzzle ? referenceMissionContract(id, puzzle) : undefined;
}
