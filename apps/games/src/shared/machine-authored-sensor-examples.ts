import { mission, part, type Authored } from './machine-puzzle-builder.ts';

type SensorKind = 'pressureSwitch' | 'limitSwitch' | 'contactSensor';

function sensor(kind: SensorKind, title: string, description: string): Authored {
  const puzzle = mission(
    title,
    description,
    'Place the sensor at (180, 180) under the falling payload and wire it to the motor.',
    [
      part('challenge-payload', kind === 'pressureSwitch' ? 'weight' : 'ball', 180, 100),
      part('challenge-wheel', 'switchedWheel', 550, 200),
    ],
    [
      {
        kind: 'spin',
        id: 'challenge-wheel',
        x: 550,
        y: 200,
        spin: -1,
        evidence: {
          schemaVersion: 1,
          sequence: [
            {
              type: 'signal-high',
              sourceId: 'role-sensor',
              targetId: 'challenge-wheel',
              sourcePort: 'signal-out',
              targetPort: 'signal-in',
            },
          ],
        },
      },
    ],
    { [kind]: 1 },
    [part('solution-sensor', kind, 180, 180)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-sensor', kind }];
  puzzle.level.wires = 1;
  puzzle.solutionWires = [['solution-sensor', 'challenge-wheel']];
  return puzzle;
}

export const SENSOR_EXAMPLES = [
  sensor('pressureSwitch', 'Weight permission', 'Power the motor by pressing a pressure plate with the iron weight.'),
  sensor('limitSwitch', 'Physical permission', 'Power the motor when the falling ball presses the limit switch.'),
  sensor('contactSensor', 'Passing contact', 'Power the motor when the falling ball enters the momentary sensor.'),
];
