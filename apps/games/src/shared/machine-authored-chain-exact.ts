import { CHAIN_MISSIONS } from './machine-chain-missions.ts';
import type { Authored } from './machine-puzzle-builder.ts';

// Four distinct initial bead placements keep the historic chain solution intact.
function exactChain(puzzle: Authored): Authored {
  const next = structuredClone(puzzle);
  if (next.solution.length !== 4) throw Error('Expected four reference chain beads');
  next.level.title += ' — exact route';
  next.level.goals[0].viaIds = ['role-chain-4'];
  next.level.evidenceRoles = next.solution.map((part, index) => ({
    id: 'role-chain-' + (index + 1),
    kind: part.kind,
    zone: { x: part.x, y: part.y, radius: 16 },
  }));
  return next;
}

export const CHAIN_EXACT = CHAIN_MISSIONS.map(exactChain);
