import { PARTS, type Kind } from './machine.ts';
import { mission, part } from './machine-puzzle-builder.ts';

const instruments = ['lightScale', 'heavyScale', 'finishSensor', 'finishCounter'] as const;

function signalLesson(kind: (typeof instruments)[number], cargo: Kind) {
  const counter = kind === 'finishCounter';
  const puzzle = mission(
    PARTS[kind].name + ' workshop',
    counter ? 'Count two clock pulses, then raise the finish signal.' : 'Use cargo to turn the finish signal on.',
    'Connect the selected source to the indicator pulley.',
    [
      counter ? part('challenge-input', 'clock', 150, 180) : part('challenge-input', cargo, 400, 115),
      part('challenge-indicator', 'switchedPulley', 630, 280),
    ],
    [{ id: 'challenge-indicator', kind: 'spin', x: 630, y: 280, spin: -1.5 }],
    { [kind]: 1 },
    [part('solution-trigger', kind, 400, 280)],
  );
  puzzle.level.wires = counter ? 2 : 1;
  puzzle.solutionWires = [['solution-trigger', 'challenge-indicator']];
  if (counter) puzzle.solutionWires.unshift(['challenge-input', 'solution-trigger']);
  return puzzle;
}

const flag = mission(
  'Finish flag workshop',
  'Connect an optical beam to the flag and use falling cargo to drop the flag.',
  'Put the beam underneath the ball, then wire it to the flag.',
  [part('challenge-ball', 'ball', 300, 100), part('challenge-flag', 'finishFlag', 620, 285)],
  [{ id: 'challenge-flag', kind: 'spin', x: 620, y: 285, spin: 0.55 }],
  { sensor: 1 },
  [part('solution-trigger', 'sensor', 300, 190)],
);
flag.level.wires = 1;
flag.solutionWires = [['solution-trigger', 'challenge-flag']];

export const GOAL_SIGNAL_MISSIONS = [
  signalLesson('lightScale', 'ball'),
  signalLesson('heavyScale', 'weight'),
  signalLesson('finishSensor', 'ball'),
  signalLesson('finishCounter', 'ball'),
  flag,
];
