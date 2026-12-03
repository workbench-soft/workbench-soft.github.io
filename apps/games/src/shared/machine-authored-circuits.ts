import { mission, part, source, deliver, type Authored } from './machine-puzzle-builder.ts';

function circuit(puzzle: Authored, wires: [string, string][]): Authored {
  puzzle.level.wires = wires.length;
  puzzle.solutionWires = wires;
  return puzzle;
}

export const CIRCUITS = [
  circuit(
    mission(
      'Light the wind',
      'A falling trigger ball must activate the blower through a wire. Use its air to deliver the second ball.',
      'Connect the optical sensor to the switched blower. The sensor is a beam, not a solid platform.',
      [source(170, 80, 'challenge-ball-trigger'), part('challenge-sensor', 'sensor', 170, 130), source(410, 130)],
      [deliver('challenge-ball', 510, 240, 'switchedFan')],
      { switchedFan: 1 },
      [part('solution-fan', 'switchedFan', 310, 165)],
    ),
    [['challenge-sensor', 'solution-fan']],
  ),
  circuit(
    mission(
      'Factory automation',
      'Trigger a conveyor electrically before it carries the crate into B.',
      'Place a sensor in the path of the trigger ball and wire it to the conveyor under the crate.',
      [source(180, 70, 'challenge-ball-trigger'), part('challenge-ball', 'crate', 385, 125)],
      [deliver('challenge-ball', 535, 265, 'switchedBelt')],
      { sensor: 1, switchedBelt: 1 },
      [part('solution-sensor', 'sensor', 180, 135), part('solution-belt', 'switchedBelt', 455, 301)],
    ),
    [['solution-sensor', 'solution-belt']],
  ),
  circuit(
    mission(
      'Delayed attraction',
      'Route the sensor signal through a delay relay to the magnet. The steel bearing must reach B under magnetic attraction.',
      'Connect sensor to relay, then relay to magnet. The delay is 0.35 seconds.',
      [
        source(170, 80, 'challenge-ball-trigger'),
        part('challenge-sensor', 'sensor', 170, 115),
        part('challenge-ball', 'steel', 400, 110),
      ],
      [{ ...deliver('challenge-ball', 460, 255, 'switchedMagnet'), via: ['timer', 'switchedMagnet'] }],
      { timer: 1, switchedMagnet: 1 },
      [part('solution-timer', 'timer', 270, 90), part('solution-magnet', 'switchedMagnet', 550, 200)],
    ),
    [
      ['challenge-sensor', 'solution-timer'],
      ['solution-timer', 'solution-magnet'],
    ],
  ),
];
