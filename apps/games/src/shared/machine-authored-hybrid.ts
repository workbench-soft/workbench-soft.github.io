import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

function hybrid(puzzle: Authored, wires: number, drives: number, solutionWires: [string, string][]): Authored {
  return { ...puzzle, level: { ...puzzle.level, wires, transmissions: drives }, solutionWires };
}

export const HYBRID = [
  hybrid(
    mission(
      'Signal to steel',
      'Catch the falling ball with a sensor, then transmit motor torque to the large receiver gear.',
      'Wire the sensor to the switched motor gear. Mesh that gear with the receiver at an 80-pixel centre distance.',
      [
        source(180, 80),
        part('challenge-sensor', 'sensor', 180, 220),
        part('challenge-receiver', 'gearLarge', 560, 300),
      ],
      [{ id: 'challenge-receiver', kind: 'spin', x: 560, y: 300, spin: -1.8, via: ['sensor', 'switchedGear'] }],
      { switchedGear: 1 },
      [part('solution-drive', 'switchedGear', 480, 300)],
    ),
    1,
    1,
    [
      ['challenge-sensor', 'solution-drive'],
      ['solution-drive', 'challenge-receiver'],
    ],
  ),
  hybrid(
    mission(
      'Two keys, one engine',
      'Both trigger balls must unlock a motor pulley. Carry its power across the workshop using a belt.',
      'Connect both sensors to AND, AND to the motor pulley, then connect the pulleys. The receiver needs at least 3.8 radians per second.',
      [
        source(110, 60, 'challenge-ball-a'),
        source(250, 80, 'challenge-ball-b'),
        part('challenge-sensor-a', 'sensor', 110, 150),
        part('challenge-sensor-b', 'sensor', 250, 210),
        part('challenge-receiver', 'pulleySmall', 720, 300),
      ],
      [{ id: 'challenge-receiver', kind: 'spin', x: 720, y: 300, spin: -3.8, via: ['andGate', 'switchedPulley'] }],
      { andGate: 1, switchedPulley: 1 },
      [part('solution-and', 'andGate', 330, 120), part('solution-drive', 'switchedPulley', 480, 300)],
    ),
    3,
    1,
    [
      ['challenge-sensor-a', 'solution-and'],
      ['challenge-sensor-b', 'solution-and'],
      ['solution-and', 'solution-drive'],
      ['solution-drive', 'challenge-receiver'],
    ],
  ),
  hybrid(
    mission(
      'Slow start',
      'Use a delay relay to start a gear train, and turn the receiver in the same direction as the motor.',
      'Sensor → timer → switched motor gear. Add a small idler between the motor and large receiver to reverse rotation twice.',
      [
        source(150, 80),
        part('challenge-sensor', 'sensor', 150, 180),
        part('challenge-receiver', 'gearLarge', 608, 300),
      ],
      [{ id: 'challenge-receiver', kind: 'spin', x: 608, y: 300, spin: 1.8, via: ['timer', 'switchedGear'] }],
      { timer: 1, switchedGear: 1, gearSmall: 1 },
      [
        part('solution-timer', 'timer', 300, 160),
        part('solution-drive', 'switchedGear', 480, 300),
        part('solution-idler', 'gearSmall', 536, 300),
      ],
    ),
    2,
    2,
    [
      ['challenge-sensor', 'solution-timer'],
      ['solution-timer', 'solution-drive'],
      ['solution-drive', 'solution-idler'],
      ['solution-idler', 'challenge-receiver'],
    ],
  ),
];
