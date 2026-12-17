import { PHYSICAL_01 } from './machine-curated-physical-01.ts';

// Append a new exact route; the historical curated mission remains unchanged.
export const DOWNHILL_EXACT = (() => {
  const puzzle = structuredClone(PHYSICAL_01);
  puzzle.level.title += ' — exact route';
  puzzle.level.goals[0].viaIds = ['role-entry', 'role-exit'];
  puzzle.level.evidenceRoles = [
    { id: 'role-entry', kind: 'ramp', zone: { x: 220, y: 220, radius: 45 } },
    { id: 'role-exit', kind: 'ramp', zone: { x: 348, y: 282, radius: 45 } },
  ];
  return puzzle;
})();
