import { mission, part, source, deliver, type Authored } from './machine-puzzle-builder.ts';

function wired(puzzle: Authored, wires: [string, string][]): Authored {
  return { ...puzzle, level: { ...puzzle.level, wires: wires.length }, solutionWires: wires };
}

export const LOGIC = [
  wired(
    mission(
      'Double permission',
      'Two independent falling balls must trigger both sensors before the conveyor starts. Deliver the crate with the AND gate.',
      'Connect both sensors to AND, then AND to the conveyor. One input is not enough.',
      [
        source(100, 50, 'challenge-ball-a'),
        source(230, 70, 'challenge-ball-b'),
        part('challenge-sensor-a', 'sensor', 100, 100),
        part('challenge-sensor-b', 'sensor', 230, 135),
        part('challenge-ball', 'crate', 385, 125),
      ],
      [{ ...deliver('challenge-ball', 535, 265, 'switchedBelt'), via: ['andGate', 'switchedBelt'] }],
      { andGate: 1, switchedBelt: 1 },
      [part('solution-and', 'andGate', 170, 220), part('solution-belt', 'switchedBelt', 455, 301)],
    ),
    [
      ['challenge-sensor-a', 'solution-and'],
      ['challenge-sensor-b', 'solution-and'],
      ['solution-and', 'solution-belt'],
    ],
  ),
  wired(
    mission(
      'Either way',
      'Choose either trigger sensor to start the blower through an OR gate. Both paths can work; you only have two wires.',
      'Pick one of the two sensors, wire it to OR, then wire OR to the blower.',
      [
        source(100, 80, 'challenge-ball-a'),
        source(200, 80, 'challenge-ball-b'),
        part('challenge-sensor-a', 'sensor', 100, 130),
        part('challenge-sensor-b', 'sensor', 200, 130),
        source(410, 130),
      ],
      [{ ...deliver('challenge-ball', 510, 240, 'switchedFan'), via: ['orGate', 'switchedFan'] }],
      { orGate: 1, switchedFan: 1 },
      [part('solution-or', 'orGate', 150, 220), part('solution-fan', 'switchedFan', 310, 165)],
    ),
    [
      ['challenge-sensor-a', 'solution-or'],
      ['solution-or', 'solution-fan'],
    ],
  ),
];
