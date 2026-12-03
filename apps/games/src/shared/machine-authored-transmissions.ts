import { mission, part, type Authored } from './machine-puzzle-builder.ts';

function linked(puzzle: Authored, wires: [string, string][]): Authored {
  return { ...puzzle, level: { ...puzzle.level, transmissions: wires.length }, solutionWires: wires };
}

export const MECHANICAL = [
  linked(
    mission(
      'Reverse the rotation',
      'Turn the large receiver gear counter to the motor, at a speed of at least 1.8 radians per second.',
      'Place the motor gear beside the large gear: centres must be 80 pixels apart. Connect the touching gears.',
      [part('challenge-receiver', 'gearLarge', 560, 300)],
      [{ id: 'challenge-receiver', kind: 'spin', x: 560, y: 300, spin: -1.8 }],
      { gearDrive: 1 },
      [part('solution-drive', 'gearDrive', 480, 300)],
    ),
    [['solution-drive', 'challenge-receiver']],
  ),
  linked(
    mission(
      'Across the gap',
      'Transmit rotation across a gap to the small receiver pulley, keeping the same direction and increasing speed.',
      'Put the powered pulley at least 61 pixels away from the small pulley and connect them with a belt.',
      [part('challenge-receiver', 'pulleySmall', 650, 300)],
      [{ id: 'challenge-receiver', kind: 'spin', x: 650, y: 300, spin: -3.8 }],
      { pulleyDrive: 1 },
      [part('solution-drive', 'pulleyDrive', 420, 300)],
    ),
    [['solution-drive', 'challenge-receiver']],
  ),
  linked(
    mission(
      'Three in a row',
      'Use an intermediate small gear to reverse the motion twice. The large receiver must spin in the motor direction.',
      'Place the small idler between the motor and receiver; mesh both pairs. The idler changes direction without changing the final ratio.',
      [part('challenge-drive', 'gearDrive', 350, 300), part('challenge-receiver', 'gearLarge', 478, 300)],
      [{ id: 'challenge-receiver', kind: 'spin', x: 478, y: 300, spin: 1.8 }],
      { gearSmall: 1 },
      [part('solution-idler', 'gearSmall', 406, 300)],
    ),
    [
      ['challenge-drive', 'solution-idler'],
      ['solution-idler', 'challenge-receiver'],
    ],
  ),
];
