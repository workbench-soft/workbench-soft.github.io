import { mission, part, type Authored } from './machine-puzzle-builder.ts';

type RotorKind = 'gearTorqueLight' | 'pulleyTorqueLight' | 'pulleyDrive';

function rotor(driver: RotorKind, title: string): Authored {
  const gear = driver === 'gearTorqueLight';
  const receiver = gear ? 'gearSmall' : 'pulleyLarge';
  const x = gear ? 536 : 680;
  const puzzle = mission(
    title,
    'Transmit rotation from the placed motor to the free receiver. The receiver must rotate in the expected direction.',
    gear ? 'Mesh the light motor gear at (480, 300).' : 'Connect the motor at (480, 300) to the receiver with a belt.',
    [part('challenge-rotor', receiver, x, 300)],
    [
      {
        id: 'challenge-rotor',
        kind: 'spin',
        x,
        y: 300,
        spin: driver === 'pulleyTorqueLight' ? 1 : -1,
        viaIds: ['role-drive'],
      },
    ],
    { [driver]: 1 },
    [part('solution-drive', driver, 480, 300)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-drive', kind: driver }];
  puzzle.level.transmissions = 1;
  puzzle.solutionWires = [['solution-drive', 'challenge-rotor']];
  return puzzle;
}

export const ROTOR_EXAMPLES = [
  rotor('gearTorqueLight', 'Light gear drive'),
  rotor('pulleyTorqueLight', 'Light belt drive'),
  rotor('pulleyDrive', 'Large pulley reduction'),
];
