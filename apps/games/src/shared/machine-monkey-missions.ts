import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { linked } from './machine-appliance-missions.ts';
import { animalCopy } from '../kinetic/animal-copy.ts';

const en = animalCopy('en');

// A monkey bike belted to a fan, a cork ball on a short shelf and a walled corner below it.
const bikeScene = [
  part('challenge-bike', 'monkeyBike', 240, 300),
  part('challenge-fan', 'beltFan', 430, 303),
  part('challenge-banana-shelf', 'shortBeam', 120, 365),
  part('challenge-shelf', 'shortBeam', 520, 330),
  part('challenge-cargo', 'cork', 520, 303),
  part('challenge-floor', 'longBeam', 640, 420),
  part('challenge-wall', 'wall', 760, 380),
];
const corner = [{ id: 'challenge-cargo', kind: 'deliver' as const, x: 725, y: 393 }];
const belt: [string, string] = ['challenge-bike', 'challenge-fan'];

// Training 4: the monkey pedals while it sees the banana.
const bananaBike = linked(
  mission(en.bananaBike.title, en.bananaBike.description, en.bananaBike.hint, bikeScene, corner, { banana: 1 }, [
    part('solution-banana', 'banana', 120, 350),
  ]),
  [belt],
  [],
);

// Training 5: the lizard flicks the resting ball up onto the walled shelf.
const lizardToss = mission(
  en.lizardToss.title,
  en.lizardToss.description,
  en.lizardToss.hint,
  [
    part('challenge-floor', 'longBeam', 300, 420),
    part('challenge-ball', 'ball', 300, 397),
    part('challenge-shelf', 'shortBeam', 450, 360),
    part('challenge-stop', 'wall', 500, 320),
  ],
  [{ id: 'challenge-ball', kind: 'deliver', x: 455, y: 330 }],
  { lizard: 1 },
  [part('solution-lizard', 'lizard', 262, 403)],
);

// Combined: a falling weight jerks the curtain rope; the monkey sees the banana and pedals.
const curtainCall = linked(
  mission(
    en.curtainCall.title,
    en.curtainCall.description,
    en.curtainCall.hint,
    [...bikeScene, part('challenge-banana', 'banana', 120, 350), part('challenge-curtain', 'curtain', 180, 320)],
    corner,
    { steel: 1 },
    [part('solution-weight', 'steel', 180, 440)],
  ),
  [belt],
  [['challenge-curtain', 'solution-weight']],
);
curtainCall.level.wires = 0;
curtainCall.level.ropes = 1;

/** G06 monkey bike, lizard and curtain missions (#1637), appended after `ANIMAL_MISSIONS`. */
export const MONKEY_MISSIONS: Authored[] = [bananaBike, lizardToss, curtainCall];
