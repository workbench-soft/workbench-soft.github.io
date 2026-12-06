import { PARTS, type Kind } from './machine.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';

// Each payload is a required goal object, not a decorative inventory entry.
function landing(kind: Kind): Authored {
  const name = PARTS[kind].name;
  const puzzle = mission(
    'Soft landing: ' + name,
    'Catch the falling ' + name.toLowerCase() + ' on the impact cushion and bring it to rest in the receiver.',
    'Place the cushion directly under the payload at (480, 350).',
    [part('challenge-payload', kind, 480, 100)],
    [
      {
        kind: 'deliver',
        id: 'challenge-payload',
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

export const MATERIAL_EXAMPLES = [
  landing('marble'),
  landing('bowling'),
  landing('cork'),
  landing('brick'),
  landing('block'),
];
