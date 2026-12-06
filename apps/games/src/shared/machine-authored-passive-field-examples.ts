import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';
import type { Kind } from './machine.ts';

function field(kind: 'ironMagnet' | 'wideFan'): Authored {
  const magnet = kind === 'ironMagnet';
  const puzzle = mission(
    magnet ? 'Iron attraction' : 'Broad airflow',
    magnet
      ? 'Use the iron-only magnetic field to pull the weight sideways.'
      : 'Use a broad air stream to redirect the falling ball.',
    magnet ? 'Place the iron magnet at (510, 170).' : 'Place the wide blower at (310, 130), facing right.',
    [magnet ? part('challenge-ball', 'weight', 400, 150) : source(410, 130)],
    [
      {
        id: 'challenge-ball',
        kind: 'deliver',
        x: magnet ? 460 : 470,
        y: magnet ? 195 : 185,
        evidence: {
          schemaVersion: 1,
          sequence: [{ type: 'field', sourceId: 'role-field', targetId: 'challenge-ball' }],
        },
      },
    ],
    { [kind]: 1 },
    [part('solution-field', kind, magnet ? 510 : 310, magnet ? 170 : 130)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-field', kind }];
  return puzzle;
}

function spring(kind: 'softSpring' | 'stiffSpring'): Authored {
  const puzzle = mission(
    kind === 'softSpring' ? 'Soft suspension' : 'Stiff suspension',
    'Support the falling ball with the spring and keep its speed below the receiver limit.',
    'Place the spring anchor at (480, 100) and connect it to the ball.',
    [source(480, 300)],
    [
      {
        id: 'challenge-ball',
        kind: 'deliver',
        x: 480,
        y: kind === 'softSpring' ? 330 : 300.4,
        tolerance: { x: 20, y: kind === 'softSpring' ? 10 : 0.2 },
        maxSpeed: 5,
      },
    ],
    { [kind]: 1 },
    [part('solution-spring', kind, 480, 100)],
  );
  puzzle.level.springs = 1;
  puzzle.solutionWires = [['solution-spring', 'challenge-ball']];
  return puzzle;
}

function hinged(kind: Kind, x: number): Authored {
  const puzzle = mission(
    kind === 'limitedHinge' ? 'Limited swing' : 'Balance point',
    'Intercept the falling ball with the hinged arm.',
    'Align the pivot axle with the falling ball.',
    [source(480, 200)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 220, viaIds: ['role-arm'] }],
    { [kind]: 1 },
    [part('solution-arm', kind, x, 250)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-arm', kind }];
  return puzzle;
}

export const PASSIVE_FIELD_EXAMPLES = [
  field('ironMagnet'),
  field('wideFan'),
  spring('softSpring'),
  spring('stiffSpring'),
  hinged('limitedHinge', 540),
  hinged('seesaw', 480),
];
