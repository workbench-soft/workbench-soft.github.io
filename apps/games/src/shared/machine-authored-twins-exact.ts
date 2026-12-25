import { STARTER_MISSIONS } from './machine-authored-starter.ts';
import type { Authored } from './machine-puzzle-builder.ts';

// Each ball falls straight down, so a wide zone below it tells the two equal
// trampolines apart without refusing a placement that could win before.
export const TWINS_EXACT: Authored = (() => {
  const source = STARTER_MISSIONS.find(({ level }) => level.title === 'The twins');
  if (!source) throw Error('missing-twins-mission');
  const puzzle = structuredClone(source);
  puzzle.level.title += ' — exact route';
  puzzle.level.goals.forEach((goal, index) => (goal.viaIds = [index ? 'role-right' : 'role-left']));
  puzzle.level.evidenceRoles = [
    { id: 'role-left', kind: 'trampoline', zone: { x: 300, y: 350, radius: 170 } },
    { id: 'role-right', kind: 'trampoline', zone: { x: 660, y: 350, radius: 170 } },
  ];
  return puzzle;
})();
