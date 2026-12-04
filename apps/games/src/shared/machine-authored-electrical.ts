import { mission, part, source, deliver, type Authored } from './machine-puzzle-builder.ts';
import type { Kind, Part } from './machine.ts';

const triggers = () => [
  source(170, 80, 'challenge-trigger'),
  part('challenge-sensor', 'sensor', 170, 115),
  source(520, 110),
];

function hamsterCircuit(title: string, description: string, hint: string, stage: Part): Authored {
  const kind = stage.kind;
  const puzzle = mission(
    title,
    description,
    hint,
    triggers(),
    [{ ...deliver('challenge-ball', 574, 344, 'switchedHamster'), via: [kind, 'switchedHamster'] }],
    { [kind]: 1, switchedHamster: 1 },
    [stage, part('solution-wheel', 'switchedHamster', 480, 300)],
  );
  puzzle.level.wires = 2;
  puzzle.solutionWires = [
    ['challenge-sensor', stage.id],
    [stage.id, 'solution-wheel'],
  ];
  return puzzle;
}

function manualMission(): Authored {
  const sourceKind: Kind = 'manualSwitch';
  const puzzle = mission(
    'Manual permission',
    'Set a manual switch ON to power the hamster wheel and deliver the ball.',
    'Set the initial switch state to ON in the inspector. Connect it to the hamster at (480, 300).',
    [source(520, 110)],
    [{ ...deliver('challenge-ball', 574, 344, 'switchedHamster'), via: [sourceKind, 'switchedHamster'] }],
    { manualSwitch: 1, switchedHamster: 1 },
    [
      { ...part('solution-switch', sourceKind, 270, 90), switchOn: true },
      part('solution-wheel', 'switchedHamster', 480, 300),
    ],
  );
  puzzle.level.wires = 1;
  puzzle.solutionWires = [['solution-switch', 'solution-wheel']];
  return puzzle;
}

export const ELECTRICAL_TRAINING = [
  hamsterCircuit(
    'Set your delay',
    'Use an adjustable timer between the optical trigger and the hamster wheel.',
    'Choose six ticks in the timer inspector, then connect the sensor, timer and hamster.',
    { ...part('solution-timer', 'adjustableTimer', 270, 90), delayTicks: 6 },
  ),
  hamsterCircuit(
    'Remember the trigger',
    'The optical sensor must change the latch state and start the hamster wheel.',
    'Connect the optical sensor to a toggle latch, then wire the latch to the hamster.',
    part('solution-latch', 'toggleLatch', 270, 90),
  ),
  manualMission(),
];
