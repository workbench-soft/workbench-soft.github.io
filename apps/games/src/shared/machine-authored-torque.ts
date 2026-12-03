import { mission, part, type Authored } from './machine-puzzle-builder.ts';

function overcome(gear: boolean): Authored {
  const driver = gear ? 'gearTorqueHeavy' : 'pulleyTorqueHeavy';
  const receiver = gear ? 'gearDrive' : 'pulleyDrive';
  const x = gear ? 544 : 680;
  const puzzle = mission(
    gear ? 'Overcome a competing gear motor' : 'Overcome a competing belt motor',
    'Use the stronger motor to overcome a 120 N m motor turning against the desired motion.',
    'Connect the high-torque motor at (480, 300) to the opposing motor. Observe the direction of rotation.',
    [part('challenge-drive', receiver, x, 300)],
    [{ id: 'challenge-drive', kind: 'spin', x, y: 300, spin: gear ? -2.7 : 2.7, via: driver }],
    { [driver]: 1 },
    [part('solution-drive', driver, 480, 300)],
  );
  return {
    ...puzzle,
    level: { ...puzzle.level, transmissions: 1 },
    solutionWires: [['solution-drive', 'challenge-drive']],
  };
}

export const TORQUE_MISSIONS = [overcome(true), overcome(false)];
