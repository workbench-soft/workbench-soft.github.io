import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

const release = mission(
  'Press and release',
  'Run the wheel briefly with a pulse button. It must turn off automatically after six ticks.',
  'Place a Pulse button, connect it to the wheel, then Run and press it in the inspector.',
  [part('challenge-wheel', 'switchedWheel', 500, 150)],
  [
    {
      id: 'challenge-wheel',
      kind: 'stop',
      x: 500,
      y: 150,
      evidence: {
        schemaVersion: 1,
        sequence: [
          {
            type: 'signal-high',
            sourceId: 'role-button',
            targetId: 'challenge-wheel',
            sourcePort: 'signal-out',
            targetPort: 'signal-in',
            minDuration: 6,
            maxDuration: 6,
          },
          {
            type: 'signal-low',
            sourceId: 'role-button',
            targetId: 'challenge-wheel',
            sourcePort: 'signal-out',
            targetPort: 'signal-in',
            minDelay: 6,
            maxDelay: 6,
          },
        ],
      },
    },
  ],
  { manualButton: 1 },
  [part('solution-button', 'manualButton', 280, 150)],
);
release.level.evidenceRoles = [{ id: 'role-button', kind: 'manualButton' }];
release.level.wires = 1;
release.solutionWires = [['solution-button', 'challenge-wheel']];
release.solutionEvents = [{ tick: 12, partId: 'solution-button', on: true }];

const remember = mission(
  'Remember a press',
  'Use a short button press to latch the hamster wheel on and deliver the falling ball.',
  'Connect Pulse button → Toggle latch → Triggered hamster wheel at (480, 300). Run, then press the button.',
  [source(520, 110)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 574, y: 344, via: ['manualButton', 'toggleLatch', 'switchedHamster'] }],
  { manualButton: 1, toggleLatch: 1, switchedHamster: 1 },
  [
    part('solution-button', 'manualButton', 200, 90),
    part('solution-latch', 'toggleLatch', 300, 90),
    part('solution-wheel', 'switchedHamster', 480, 300),
  ],
);
remember.level.wires = 2;
remember.solutionWires = [
  ['solution-button', 'solution-latch'],
  ['solution-latch', 'solution-wheel'],
];
remember.solutionEvents = [{ tick: 12, partId: 'solution-button', on: true }];

export const BUTTON_MISSIONS: Authored[] = [release, remember];
