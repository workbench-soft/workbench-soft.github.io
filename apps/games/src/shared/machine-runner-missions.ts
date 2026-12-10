import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import type { Part } from './machine.ts';
import { runnerCopy } from '../kinetic/runner-copy.ts';

const en = runnerCopy('en');

// A cork ball on a short shelf, a floor below it and a wall that stops it in the corner.
function corner(shelfX: number, floorX: number): Part[] {
  return [
    part('challenge-shelf', 'shortBeam', shelfX, 330),
    part('challenge-cargo', 'cork', shelfX, 303),
    part('challenge-floor', 'longBeam', floorX, 420),
    part('challenge-wall', 'wall', floorX + 120, 380),
  ];
}
const goal = (floorX: number) => ({ id: 'challenge-cargo', kind: 'deliver' as const, x: floorX + 85, y: 393 });

function belted(puzzle: Authored, belts: [string, string][], wires: [string, string][] = []): Authored {
  puzzle.level.transmissions = belts.length;
  if (wires.length) puzzle.level.wires = wires.length;
  puzzle.solutionWires = [...belts, ...wires];
  return puzzle;
}

// Training 1: a squirrel wheel turns a belt fan that blows the ball off the shelf.
const wheel = belted(
  mission(
    en.wheel.title,
    en.wheel.description,
    en.wheel.hint,
    [part('challenge-wheel', 'runnerWheel', 240, 300), ...corner(520, 640)],
    [goal(640)],
    { beltFan: 1 },
    [part('solution-fan', 'beltFan', 430, 303)],
  ),
  [['challenge-wheel', 'solution-fan']],
);

// Training 2: the blower turns a windmill; its belt turns the fan beside the ball.
const wind = belted(
  mission(
    en.wind.title,
    en.wind.description,
    en.wind.hint,
    [part('challenge-blower', 'fan', 150, 300), part('challenge-fan', 'beltFan', 560, 303), ...corner(640, 760)],
    [goal(760)],
    { windmill: 1 },
    [part('solution-windmill', 'windmill', 260, 300)],
  ),
  [['solution-windmill', 'challenge-fan']],
);

// Training 3: a toy car runs in place on the drum; the drum belt turns the fan.
const drum = belted(
  mission(
    en.drum.title,
    en.drum.description,
    en.drum.hint,
    [part('challenge-toy', 'toyRoadster', 300, 208), part('challenge-fan', 'beltFan', 480, 303), ...corner(560, 680)],
    [goal(680)],
    { drumTreadmill: 1 },
    [part('solution-drum', 'drumTreadmill', 300, 300)],
  ),
  [['solution-drum', 'challenge-fan']],
);

// Training 4: the crank lever is on from the start, so the crank turns the fan.
const crank = belted(
  mission(
    en.crank.title,
    en.crank.description,
    en.crank.hint,
    [part('challenge-fan', 'beltFan', 430, 303), ...corner(520, 640)],
    [goal(640)],
    { handCrank: 1 },
    [{ ...part('solution-crank', 'handCrank', 260, 300), switchOn: true }],
  ),
  [['solution-crank', 'challenge-fan']],
);

// Combined: a falling ball bumps the mouse motor; the generator switches on the blower.
const bump = belted(
  mission(
    en.bump.title,
    en.bump.description,
    en.bump.hint,
    [part('challenge-ball', 'ball', 400, 120), part('challenge-blower', 'switchedFan', 600, 303), ...corner(700, 820)],
    [goal(820)],
    { bumpRunner: 1, beltGenerator: 1 },
    [part('solution-mouse', 'bumpRunner', 400, 300), part('solution-generator', 'beltGenerator', 520, 300)],
  ),
  [['solution-mouse', 'solution-generator']],
  [['solution-generator', 'challenge-blower']],
);

export const RUNNER_MISSIONS = [wheel, wind, drum, crank, bump];
