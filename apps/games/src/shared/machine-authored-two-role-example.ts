import { mission, part, source, deliver } from './machine-puzzle-builder.ts';
import type { Goal } from './machine-level-types.ts';

function bounce(id: string, x: number, role: string): Goal {
  return { ...deliver(id, x, 175, 'trampoline', 'up'), viaIds: [role] };
}

const puzzle = mission(
  'Two independent bounce paths',
  'Bounce each ball upwards using its own trampoline. Place one trampoline in each of the two indicated areas.',
  'Place trampolines near (300, 350) and (660, 350). Each ball must touch its own trampoline.',
  [source(300, 100), source(660, 100, 'challenge-ball-b')],
  [bounce('challenge-ball', 300, 'role-left'), bounce('challenge-ball-b', 660, 'role-right')],
  { trampoline: 2 },
  [part('solution-left', 'trampoline', 300, 350), part('solution-right', 'trampoline', 660, 350)],
);
puzzle.level.evidenceRoles = [
  { id: 'role-left', kind: 'trampoline', zone: { x: 300, y: 350, radius: 60 } },
  { id: 'role-right', kind: 'trampoline', zone: { x: 660, y: 350, radius: 60 } },
];

export const TWO_ROLE_EXAMPLE = puzzle;
