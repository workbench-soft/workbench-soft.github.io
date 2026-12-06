import { PARTS } from './machine.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';

function domino(kind: 'dominoTall' | 'dominoHeavy'): Authored {
  const puzzle = mission(
    'Land the ' + PARTS[kind].name.toLowerCase(),
    'Catch the falling domino on the cushion and reduce its speed below 35 pixels per second.',
    'Place the cushion directly beneath the domino at (480, 350).',
    [part('challenge-domino', kind, 480, 100)],
    [
      {
        id: 'challenge-domino',
        kind: 'deliver',
        x: 480,
        y: 350 - (PARTS.cushion.h + PARTS[kind].h) / 2,
        maxSpeed: 35,
        viaIds: ['role-cushion'],
      },
    ],
    { cushion: 1 },
    [part('solution-cushion', 'cushion', 480, 350)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-cushion', kind: 'cushion' }];
  return puzzle;
}

const rubber = mission(
  'Elastic return',
  'Send the rubber ball upward into the target after bouncing off the trampoline.',
  'Put the trampoline directly below the ball at (480, 350).',
  [part('challenge-ball', 'rubber', 480, 100)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 175, motion: 'up', viaIds: ['role-trampoline'] }],
  { trampoline: 1 },
  [part('solution-trampoline', 'trampoline', 480, 350)],
);
rubber.level.evidenceRoles = [{ id: 'role-trampoline', kind: 'trampoline' }];

const reverse = mission(
  'Reverse factory shift',
  'Carry the crate leftward using the reverse conveyor.',
  'Place the reverse conveyor at (505, 301) beneath the crate.',
  [part('challenge-crate', 'crate', 575, 125)],
  [{ id: 'challenge-crate', kind: 'deliver', x: 425, y: 265, viaIds: ['role-belt'] }],
  { reverseBelt: 1 },
  [part('solution-belt', 'reverseBelt', 505, 301)],
);
reverse.level.evidenceRoles = [{ id: 'role-belt', kind: 'reverseBelt' }];

export const PAYLOAD_BELT_EXAMPLES = [domino('dominoTall'), domino('dominoHeavy'), rubber, reverse];
