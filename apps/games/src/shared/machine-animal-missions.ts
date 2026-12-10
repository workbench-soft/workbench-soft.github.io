import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { linked } from './machine-appliance-missions.ts';
import { animalCopy } from '../kinetic/animal-copy.ts';

const en = animalCopy('en');
const floor = (count: number) =>
  Array.from({ length: count }, (_, i) => part('challenge-floor-' + i, 'longBeam', 115 + i * 230, 420));
const reach = (id: string, x: number, y: number) => [{ id, kind: 'reach' as const, x, y }];

// Training 1: the mouse runs to cheese it can see.
const cheeseRun = mission(
  en.cheeseRun.title,
  en.cheeseRun.description,
  en.cheeseRun.hint,
  [...floor(3), part('challenge-mouse', 'mouse', 180, 402)],
  reach('challenge-mouse', 515, 402),
  { toyCheese: 1 },
  [part('solution-cheese', 'toyCheese', 560, 398)],
);

// Training 2: the powered can opener opens the can, and the cat walks over to eat.
const dinnerTime = linked(
  mission(
    en.dinnerTime.title,
    en.dinnerTime.description,
    en.dinnerTime.hint,
    [
      ...floor(3),
      part('challenge-cat', 'cat', 150, 394),
      part('challenge-can', 'foodCan', 520, 398),
      { ...part('challenge-socket', 'wallSocket', 640, 300), switchOn: true },
    ],
    reach('challenge-cat', 474, 394),
    { canOpener: 1 },
    [part('solution-opener', 'canOpener', 520, 360)],
  ),
  [],
  [['challenge-socket', 'solution-opener']],
);

// Training 3: a wall turns the pedestrian back toward home.
const wayHome = mission(
  en.wayHome.title,
  en.wayHome.description,
  en.wayHome.hint,
  [...floor(3), part('challenge-pedestrian', 'pedestrian', 480, 383)],
  reach('challenge-pedestrian', 400, 383),
  { wall: 1 },
  [part('solution-wall', 'wall', 600, 345)],
);

// Combined: the cat chases the mouse; a low beam lets the mouse through and stops the cat.
const mouseHole = mission(
  en.mouseHole.title,
  en.mouseHole.description,
  en.mouseHole.hint,
  [...floor(4), part('challenge-cat', 'cat', 60, 394), part('challenge-mouse', 'mouse', 250, 402)],
  reach('challenge-mouse', 740, 402),
  { shortBeam: 1 },
  [part('solution-gap', 'shortBeam', 420, 381)],
);

/** G06 missions (#1637), appended after the G09 air missions. */
export const ANIMAL_MISSIONS: Authored[] = [cheeseRun, dinnerTime, wayHome, mouseHole];
