import type { Blueprint } from '../machine.ts';
import { at, wire } from './spatial-parity.ts';

const deck = (id: string, x: number, z: number) =>
  Array.from({ length: 8 }, (_, i) => at(id + i, 'longBeam', x, 420, 0, { z: z + i * 15 }));

/** A cat chases a mouse across a deck, a monkey drives a fan, a man walks and a lizard flicks a ball. */
export const animalsFixture: Blueprint = {
  space: 'spatial',
  parts: [
    ...deck('deck', 200, 0),
    ...deck('yard', 700, 0),
    at('cat', 'cat', 120, 394, 0, { z: 10 }),
    at('mouse', 'mouse', 220, 402, 0, { z: 60 }),
    at('cheese', 'toyCheese', 290, 398, 0, { z: 95 }),
    at('man', 'pedestrian', 640, 383, 0, { z: 15 }),
    at('fence', 'wall', 770, 360, 0, { z: 15 }),
    at('lizard', 'lizard', 660, 403, 0, { z: 90 }),
    at('ball', 'ball', 698, 397, 0, { z: 92 }),
    at('monkey', 'monkeyBike', 420, 200, 0, { z: -60 }),
    at('fan', 'beltFan', 600, 200, 0, { z: -60 }),
    at('banana', 'banana', 330, 240, 0, { z: -60 }),
    at('stand', 'shortBeam', 330, 256, 0, { z: -60 }),
    at('switch', 'manualSwitch', 860, 200, 0, { z: 0, switchOn: true }),
    at('opener', 'canOpener', 860, 300, 0, { z: 0 }),
    at('can', 'foodCan', 860, 340, 0, { z: 0 }),
    at('shelf', 'shortBeam', 860, 362, 0, { z: 0 }),
  ],
  links: [{ id: 'belt', from: 'monkey', to: 'fan', type: 'belt', length: 180 }, wire('switch', 'opener')],
};
