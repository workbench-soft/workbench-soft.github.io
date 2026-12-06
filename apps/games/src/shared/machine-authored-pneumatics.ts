import { deliver, mission, part, source, type Authored } from './machine-puzzle-builder.ts';
import type { GoalEvidence } from './machine-goal-evidence.ts';

function pressureDelivery(from: string): GoalEvidence {
  return {
    schemaVersion: 1,
    sequence: [
      {
        type: 'pneumatic-pressure',
        sourceId: from,
        targetId: 'role-cylinder',
        sourcePort: 'air-out',
        targetPort: 'air-in',
        minDuration: 3,
      },
      { type: 'contact', sourceId: 'role-cylinder', targetId: 'challenge-ball' },
    ],
  };
}

const training = mission(
  'Air-powered delivery',
  'Connect a compressor to a piston and push the ball along the track. A hose supplies pressure; it is not an electrical wire.',
  'Place the pneumatic piston at (300, 300), facing right, then connect the compressor to it.',
  [
    part('challenge-compressor', 'airCompressor', 160, 170),
    source(350, 300),
    part('challenge-track', 'longBeam', 400, 333),
  ],
  [{ ...deliver('challenge-ball', 445, 300, 'pneumaticPiston'), evidence: pressureDelivery('challenge-compressor') }],
  { pneumaticPiston: 1 },
  [part('solution-cylinder', 'pneumaticPiston', 300, 300)],
);
training.level.hoses = 1;
training.level.evidenceRoles = [{ id: 'role-cylinder', kind: 'pneumaticPiston' }];
training.solutionWires = [['challenge-compressor', 'solution-cylinder']];

const controlled = mission(
  'Valve-controlled lift',
  'Use an electrical switch to open a pneumatic valve, then lift the ball with air pressure. Bypassing the valve does not count.',
  'Place the valve at (280, 160) and wide piston at (480, 300), pointing up. Connect compressor → valve → piston with hoses and switch → valve with a wire.',
  [
    part('challenge-compressor', 'strongCompressor', 140, 170),
    { ...part('challenge-switch', 'manualSwitch', 160, 70), switchOn: true },
    source(480, 260),
  ],
  [{ ...deliver('challenge-ball', 480, 160, 'pneumaticLift', 'up'), evidence: pressureDelivery('role-valve') }],
  { airValve: 1, pneumaticLift: 1 },
  [part('solution-valve', 'airValve', 280, 160), part('solution-cylinder', 'pneumaticLift', 480, 300, -Math.PI / 2)],
);
controlled.level.hoses = 2;
controlled.level.wires = 1;
controlled.level.evidenceRoles = [
  { id: 'role-valve', kind: 'airValve' },
  { id: 'role-cylinder', kind: 'pneumaticLift' },
];
controlled.solutionWires = [
  ['challenge-compressor', 'solution-valve'],
  ['solution-valve', 'solution-cylinder'],
  ['challenge-switch', 'solution-valve'],
];

export const PNEUMATIC_MISSIONS: readonly Authored[] = [training, controlled];
