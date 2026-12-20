import { authoredAt } from './machine-authored.ts';
import { missionSolverVersion } from './machine-mission-solver-version.ts';
import { partSignature } from './machine-part-settings.ts';
import type { Authored } from './machine-puzzle-builder.ts';
import { digest } from './machine-mission-rule-digest.ts';
import { MISSION_CONTRACT_VERSION, missionRevision } from './machine-mission-identity.ts';

export { MISSION_CONTRACT_VERSION, missionRevision } from './machine-mission-identity.ts';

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
    solverVersion: missionSolverVersion(puzzle.level),
  } as const;
}

export async function authoredMissionContract(id: number) {
  const puzzle = authoredAt(id);
  return puzzle ? referenceMissionContract(id, puzzle) : undefined;
}
