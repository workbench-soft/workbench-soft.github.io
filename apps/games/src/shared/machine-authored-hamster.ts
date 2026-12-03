import { mission, part, source, deliver, type Authored } from './machine-puzzle-builder.ts';

function wired(puzzle: Authored, wires: [string, string][]): Authored {
  return { ...puzzle, level: { ...puzzle.level, wires: wires.length }, solutionWires: wires };
}

const triggers = () => [
  source(170, 80, 'challenge-trigger'),
  part('challenge-sensor', 'sensor', 170, 115),
  source(520, 110),
];

export const HAMSTER_MISSIONS = [
  wired(
    mission(
      'Wake the hamster',
      'Use the trigger ball to start the hamster wheel, then redirect the brass ball into the receiver.',
      'Place the switched hamster wheel at (480, 300), and connect its input to the optical sensor.',
      triggers(),
      [{ ...deliver('challenge-ball', 574, 344, 'switchedHamster'), via: ['sensor', 'switchedHamster'] }],
      { switchedHamster: 1 },
      [part('solution-wheel', 'switchedHamster', 480, 300)],
    ),
    [['challenge-sensor', 'solution-wheel']],
  ),
  wired(
    mission(
      'Hamster on schedule',
      'Start the hamster after a short delay. Delivery counts only if the timer controls the wheel.',
      'Connect the sensor to the 0.1-second timer, then the timer to the switched hamster at (480, 300).',
      triggers(),
      [{ ...deliver('challenge-ball', 574, 344, 'switchedHamster'), via: ['timerFast', 'switchedHamster'] }],
      { timerFast: 1, switchedHamster: 1 },
      [part('solution-timer', 'timerFast', 270, 90), part('solution-wheel', 'switchedHamster', 480, 300)],
    ),
    [
      ['challenge-sensor', 'solution-timer'],
      ['solution-timer', 'solution-wheel'],
    ],
  ),
];
