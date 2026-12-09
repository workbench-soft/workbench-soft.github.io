import { DOMINO_VARIANTS, ROCKER_SWITCHES } from './machine-impact-trigger-catalog.ts';
import { mission, part } from './machine-puzzle-builder.ts';

function dominoLesson(kind: keyof typeof DOMINO_VARIANTS) {
  const { name, h } = DOMINO_VARIANTS[kind];
  const rampY = kind === 'lowDomino' ? 235 : 215;
  return mission(
    name + ' workshop',
    'Guide the bowling ball into the tile so it tips over.',
    'Use a ramp to move the ball sideways. The low domino needs a lower ramp.',
    [
      part('challenge-ball', 'bowling', 380, 80),
      part('challenge-tile', kind, 550, 302 - h / 2),
      part('challenge-floor', 'beam', 550, 310),
    ],
    [{ id: 'challenge-tile', kind: 'topple', x: 550, y: 270, via: 'bowling' }],
    { ramp: 1 },
    [part('solution-ramp', 'ramp', 410, rampY, 0.6)],
  );
}

function rockerLesson(kind: keyof typeof ROCKER_SWITCHES) {
  const { name } = ROCKER_SWITCHES[kind];
  const workshop = mission(
    name + ' workshop',
    'Use the falling weight to tip the panel and turn the receiver pulley.',
    'Put the short axle end to the left of the falling weight, then wire the output to the pulley.',
    [part('challenge-weight', 'weight', 516, 95), part('challenge-pulley', 'switchedPulley', 715, 300)],
    [
      {
        id: 'challenge-pulley',
        kind: 'spin',
        x: 715,
        y: 300,
        spin: -1.5,
        evidence: {
          schemaVersion: 1,
          sequence: [
            {
              type: 'signal-high',
              sourceId: 'role-panel',
              targetId: 'challenge-pulley',
              sourcePort: 'signal-out',
              targetPort: 'signal-in',
            },
          ],
        },
      },
    ],
    { [kind]: 1 },
    [part('solution-panel', kind, 480, 300)],
  );
  workshop.level.evidenceRoles = [{ id: 'role-panel', kind }];
  workshop.level.wires = 1;
  workshop.solutionWires = [['solution-panel', 'challenge-pulley']];
  return workshop;
}

export const IMPACT_TRIGGER_MISSIONS = [
  ...Object.keys(DOMINO_VARIANTS).map((kind) => dominoLesson(kind as keyof typeof DOMINO_VARIANTS)),
  rockerLesson('impactPanel'),
  rockerLesson('rockerSwitch'),
];
