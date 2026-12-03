import { mission, part, source, deliver, type Authored } from './machine-puzzle-builder.ts';

const trigger = () => [
  source(170, 80, 'challenge-trigger'),
  part('challenge-sensor', 'sensor', 170, 115),
];

function wired(puzzle: Authored, target: string): Authored {
  return {
    ...puzzle,
    level: { ...puzzle.level, wires: 1 },
    solutionWires: [['challenge-sensor', target]],
  };
}

export const FIELD_MISSIONS = [
  mission(
    'Selective attraction',
    'Pull the steel bearing toward the receiver with the short-range steel magnet.',
    'Place the steel magnet at (510, 170), to the right of the bearing.',
    [part('challenge-ball', 'steel', 400, 150), part('challenge-iron', 'weight', 350, 100)],
    [deliver('challenge-ball', 470, 195, 'steelMagnet')],
    { steelMagnet: 1 },
    [part('solution-magnet', 'steelMagnet', 510, 170)],
  ),
  mission(
    'Focused airflow',
    'Redirect a falling ball with a narrow air stream. Aim the blower toward the receiver.',
    'Place the narrow blower at (310, 130), pointing right.',
    [source(410, 130)],
    [deliver('challenge-ball', 500, 180, 'narrowFan')],
    { narrowFan: 1 },
    [part('solution-fan', 'narrowFan', 310, 130)],
  ),
  wired(
    mission(
      'Magnetic permission',
      'Use the falling trigger to energize the steel-only magnet and move the bearing sideways.',
      'Wire the optical sensor to a switched steel magnet at (510, 170).',
      [...trigger(), part('challenge-ball', 'steel', 400, 150)],
      [{ ...deliver('challenge-ball', 470, 195, 'switchedSteelMagnet'), via: ['sensor', 'switchedSteelMagnet'] }],
      { switchedSteelMagnet: 1 },
      [part('solution-magnet', 'switchedSteelMagnet', 510, 170)],
    ),
    'solution-magnet',
  ),
  wired(
    mission(
      'Air on demand',
      'Use an optical sensor to activate a focused air stream and deliver the other ball.',
      'Wire the sensor to a switched narrow blower at (310, 130), facing right.',
      [...trigger(), source(410, 130)],
      [{ ...deliver('challenge-ball', 500, 180, 'switchedNarrowFan'), via: ['sensor', 'switchedNarrowFan'] }],
      { switchedNarrowFan: 1 },
      [part('solution-fan', 'switchedNarrowFan', 310, 130)],
    ),
    'solution-fan',
  ),
];
