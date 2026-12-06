import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import type { EventPattern } from './machine-goal-evidence.ts';

const input = (sourceId: string): EventPattern => ({
  type: 'signal-high',
  sourceId,
  targetId: 'role-clutch',
  sourcePort: 'signal-out',
  targetPort: 'signal-in',
});
const transfer: EventPattern = {
  type: 'transmission-power',
  sourceId: 'role-clutch',
  targetId: 'challenge-receiver',
  sourcePort: 'axle',
  targetPort: 'axle',
  minDuration: 12,
};

function clutchMission(resistance: boolean): Authored {
  const kind = resistance ? 'heavyFrictionClutch' : 'lightFrictionClutch';
  const control = resistance ? 'challenge-timer' : 'challenge-switch';
  const high = input(control);
  const sequence: EventPattern[] = resistance
    ? [{ ...high, type: 'signal-low', minDuration: 30 }, { ...high, minTick: 61 }, transfer]
    : [transfer];
  const puzzle = mission(
    resistance ? 'Clutch against resistance' : 'Gentle clutch engagement',
    resistance
      ? 'Wait for the timer, then use the heavy friction clutch to reverse the opposing motor. Power must pass through the clutch.'
      : 'Accelerate the large receiver through a light friction clutch. Its torque limit makes the large pulley gather speed gradually.',
    resistance
      ? 'Place the heavy clutch at (480, 300). Belt the motor through the clutch to the receiver. Wire the switch to the timer, then the timer to the clutch.'
      : 'Place the light clutch at (480, 300). Belt the motor through the clutch to the large receiver, then wire the switch to the clutch.',
    [
      part('challenge-drive', resistance ? 'pulleyDrive' : 'pulleyTorqueHeavy', 260, 300),
      part('challenge-receiver', resistance ? 'pulleyTorqueLight' : 'pulleyGiant', 700, 300),
      { ...part('challenge-switch', 'manualSwitch', 360, 100), switchOn: true },
      ...(resistance ? [part('challenge-timer', 'timerSecond', 600, 100)] : []),
    ],
    [
      {
        id: 'challenge-receiver',
        kind: 'spin',
        x: 700,
        y: 300,
        spin: resistance ? -2.6 : 1.25,
        viaIds: ['challenge-drive', 'role-clutch'],
        evidence: { schemaVersion: 1, sequence },
      },
    ],
    { [kind]: 1 },
    [part('solution-clutch', kind, 480, 300)],
  );
  return {
    ...puzzle,
    level: {
      ...puzzle.level,
      wires: resistance ? 2 : 1,
      transmissions: 2,
      evidenceRoles: [{ id: 'role-clutch', kind }],
    },
    solutionWires: [
      ['challenge-drive', 'solution-clutch'],
      ['solution-clutch', 'challenge-receiver'],
      ...(resistance ? [['challenge-switch', 'challenge-timer'] as [string, string]] : []),
      [control, 'solution-clutch'],
    ],
  };
}

export const FRICTION_CLUTCH_MISSIONS = [clutchMission(false), clutchMission(true)];
