import { AUTHORED, authoredId } from '../machine-authored.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import { verifyReference } from '../machine-reference-verification.ts';
import type { Part } from '../machine.ts';

// Test helpers for the CH05 missions: the published ID and the server's verdict on a placement.
export const idOf = (mission: Pick<CuratedMission, 'level'>) =>
  authoredId(AUTHORED.findIndex(({ level }) => level === mission.level));

/** 'refused' means the server rejected the placement before the run. */
export async function outcome(mission: CuratedMission, solution: Part[]) {
  try {
    const result = await verifyReference(idOf(mission), { ...structuredClone(mission), solution });
    return result.won ? 'won' : 'lost';
  } catch {
    return 'refused';
  }
}
