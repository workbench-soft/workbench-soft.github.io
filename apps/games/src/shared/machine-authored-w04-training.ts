import { W04_COMBINED_MISSIONS } from './machine-authored-w04-combined.ts';
import { deliver, mission, part, source, type Authored } from './machine-puzzle-builder.ts';
import { STRONG_SUPPLY_TEXT } from './machine-w04-mission-copy-fields.ts';
import { CLOCK_WHEEL_TEXT, SWITCHED_LAUNCH_TEXT } from './machine-w04-mission-copy-training.ts';

const clockWheel = mission(
  ...CLOCK_WHEEL_TEXT.en,
  [part('challenge-wheel', 'switchedWheel', 500, 100)],
  [
    {
      id: 'challenge-wheel',
      kind: 'spin',
      x: 500,
      y: 100,
      spin: -1,
      evidence: {
        schemaVersion: 1,
        sequence: [
          {
            type: 'signal-high',
            sourceId: 'role-clock',
            targetId: 'challenge-wheel',
            sourcePort: 'signal-out',
            targetPort: 'signal-in',
            minDuration: 30,
          },
        ],
      },
    },
  ],
  { clock: 1 },
  [part('solution-clock', 'clock', 300, 100)],
);
clockWheel.level.evidenceRoles = [{ id: 'role-clock', kind: 'clock' }];
clockWheel.level.wires = 1;
clockWheel.solutionWires = [['solution-clock', 'challenge-wheel']];

const switchedLaunch = mission(
  ...SWITCHED_LAUNCH_TEXT.en,
  [{ ...part('challenge-switch', 'manualSwitch', 270, 90), switchOn: true }, source(520, 110)],
  [{ ...deliver('challenge-ball', 574, 344, 'switchedWheel'), via: ['manualSwitch', 'switchedWheel'] }],
  { switchedWheel: 1 },
  [part('solution-wheel', 'switchedWheel', 480, 300)],
);
switchedLaunch.level.wires = 1;
switchedLaunch.solutionWires = [['challenge-switch', 'solution-wheel']];

const strongSupply = mission(
  ...STRONG_SUPPLY_TEXT.en,
  [
    part('challenge-cylinder', 'pneumaticPiston', 300, 300),
    source(350, 300),
    part('challenge-track', 'longBeam', 400, 333),
  ],
  [
    {
      ...deliver('challenge-ball', 445, 300, 'pneumaticPiston'),
      evidence: {
        schemaVersion: 1,
        sequence: [
          {
            type: 'pneumatic-pressure',
            sourceId: 'role-compressor',
            targetId: 'challenge-cylinder',
            sourcePort: 'air-out',
            targetPort: 'air-in',
            minDuration: 3,
          },
          { type: 'contact', sourceId: 'challenge-cylinder', targetId: 'challenge-ball' },
        ],
      },
    },
  ],
  { strongCompressor: 1 },
  [part('solution-compressor', 'strongCompressor', 160, 170)],
);
strongSupply.level.hoses = 1;
strongSupply.level.evidenceRoles = [{ id: 'role-compressor', kind: 'strongCompressor' }];
strongSupply.solutionWires = [['solution-compressor', 'challenge-cylinder']];

// Append-only W04/M06 training and combined missions for families that lacked them.
export const W04_FAMILY_MISSIONS: readonly Authored[] = [
  clockWheel,
  switchedLaunch,
  strongSupply,
  ...W04_COMBINED_MISSIONS,
];
