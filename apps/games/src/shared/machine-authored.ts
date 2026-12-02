import type { Kind, Part } from './machine.ts';
import type { Goal, Inventory, Level } from './machine-level-types.ts';

export type Authored = { level: Level; solution: Part[] };
const part = (id: string, kind: Kind, x: number, y: number, a = 0): Part => ({ id, kind, x, y, a });
const source = (x: number, y: number, id = 'challenge-ball') => part(id, 'ball', x, y);
const deliver = (id: string, x: number, y: number, via: Kind, motion?: Goal['motion']): Goal => ({
  id,
  x,
  y,
  kind: 'deliver',
  via,
  motion,
});
function mission(
  title: string,
  description: string,
  hint: string,
  parts: Part[],
  goals: Goal[],
  inventory: Inventory,
  solution: Part[],
): Authored {
  return {
    level: {
      title,
      description,
      hint,
      parts,
      goals,
      inventory,
      budget: Object.values(inventory).reduce((a, b) => a + b, 0),
    },
    solution,
  };
}

// Stable negative IDs distinguish authored puzzles from existing procedural room saves.
export const AUTHORED = [
  mission(
    'Hamster express',
    'Use one spinning hamster wheel to redirect the falling brass ball to the receiver on the right. Direct delivery does not count.',
    'Place the wheel below and slightly left of the falling ball. Its curved edge sends the ball sideways.',
    [source(520, 110)],
    [deliver('challenge-ball', 574, 344, 'hamster')],
    { hamster: 1 },
    [part('solution-wheel', 'hamster', 480, 300)],
  ),
  mission(
    'Against gravity',
    'Send the ball back UP through the target. It must bounce off your trampoline first.',
    'Put the trampoline directly under the falling ball, with enough space for it to build speed.',
    [source(480, 100)],
    [deliver('challenge-ball', 480, 175, 'trampoline', 'up')],
    { trampoline: 1 },
    [part('solution-trampoline', 'trampoline', 480, 350)],
  ),
  mission(
    'Bank shot',
    'Use the bouncer like a billiards cushion. The ball must strike it and enter the side receiver.',
    'Rotate the bouncer so the ball strikes an inclined face instead of a horizontal surface.',
    [source(480, 110)],
    [deliver('challenge-ball', 562, 220, 'bumper')],
    { bumper: 1 },
    [part('solution-bumper', 'bumper', 480, 300, 0.65)],
  ),
  mission(
    'The twins',
    'Bounce both balls back up into their individual receivers at the same time. Only two trampolines are available.',
    'Keep the two bounce paths independent and at the same height.',
    [source(300, 100), source(660, 100, 'challenge-ball-b')],
    [
      deliver('challenge-ball', 300, 175, 'trampoline', 'up'),
      deliver('challenge-ball-b', 660, 175, 'trampoline', 'up'),
    ],
    { trampoline: 2 },
    [part('solution-left', 'trampoline', 300, 350), part('solution-right', 'trampoline', 660, 350)],
  ),
] as const;

export const authoredId = (index: number) => -2 - index;
export const authoredAt = (id: number): Authored | undefined => AUTHORED[-2 - id];
