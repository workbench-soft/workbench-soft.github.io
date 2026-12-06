import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

const lift = mission(
  'Lighter than air',
  'Use a balloon to lift the cork ball into the upper receiver. Lift has a fixed force, so payload mass matters.',
  'Place the balloon at (480, 230), then connect it to the cork ball with a spring.',
  [part('challenge-ball', 'cork', 480, 300)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 160, motion: 'up' }],
  { balloon: 1 },
  [part('solution-balloon', 'balloon', 480, 230)],
);

const steer = mission(
  'Airborne permission',
  'Use the falling trigger to start an air stream and steer the rising balloon into the side receiver.',
  'Place a switched narrow blower at (300, 280), pointing right. Connect the optical sensor to it.',
  [
    source(170, 80, 'challenge-trigger'),
    part('challenge-sensor', 'sensor', 170, 115),
    part('challenge-ball', 'balloon', 400, 300),
  ],
  [
    {
      id: 'challenge-ball',
      kind: 'deliver',
      x: 520,
      y: 265,
      via: ['sensor', 'switchedNarrowFan'],
      motion: 'up',
    },
  ],
  { switchedNarrowFan: 1 },
  [part('solution-fan', 'switchedNarrowFan', 300, 280)],
);

export const BALLOON_MISSIONS: Authored[] = [
  { ...lift, level: { ...lift.level, springs: 1 }, solutionWires: [['solution-balloon', 'challenge-ball']] },
  { ...steer, level: { ...steer.level, wires: 1 }, solutionWires: [['challenge-sensor', 'solution-fan']] },
];
