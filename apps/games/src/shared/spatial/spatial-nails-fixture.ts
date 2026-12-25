import type { Blueprint } from '../machine.ts';
import { at } from './spatial-parity.ts';

/** A nailed plank and a nailed wheel under falling balls, one nail tilted into the depth. */
export const nailsFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('plank', 'plank', 300, 300, 0, { z: 40 }),
    at('nail', 'nail', 270, 300, 0, { z: 40 }),
    at('ball', 'ball', 370, 180, 0, { z: 42 }),
    at('wheel', 'looseWheel', 600, 300, 0, { z: -40, q: [0, 0.6, 0, 0.8] }),
    at('axle', 'nail', 600, 300, 0, { z: -40, q: [0, 0.6, 0, 0.8] }),
    at('marble', 'steel', 606, 180, 0, { z: -58 }),
  ],
  links: [],
};
