import { CATAPULTS } from './machine-catapult-catalog.ts';
import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

// A falling weight presses a plate; its HIGH signal releases the catapult,
// which throws the resting ball back over its pivot into the receiver.
function catapultLesson(kind: keyof typeof CATAPULTS, goalY: number): Authored {
  const tip = 480 + CATAPULTS[kind].w / 2 - 14;
  const puzzle = mission(
    CATAPULTS[kind].name + ' workshop',
    'Release the wound catapult arm at the right moment so it throws the ball up into the receiver.',
    'Put the catapult under the ball, place a pressure plate below the weight, and wire the plate to the catapult.',
    [part('challenge-weight', 'weight', 180, 100), source(tip, 351)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 432, y: goalY }],
    { [kind]: 1, pressureSwitch: 1 },
    [part('solution-catapult', kind, 480, 380), part('solution-trigger', 'pressureSwitch', 180, 180)],
  );
  puzzle.level.wires = 1;
  puzzle.solutionWires = [['solution-trigger', 'solution-catapult']];
  return puzzle;
}

export const CATAPULT_MISSIONS = [catapultLesson('springCatapult', 275), catapultLesson('longCatapult', 174)];
