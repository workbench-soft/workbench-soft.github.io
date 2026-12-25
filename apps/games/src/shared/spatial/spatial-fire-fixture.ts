import type { Blueprint } from '../machine.ts';
import { at } from './spatial-parity.ts';

/** A candle burns a fuse to dynamite, nitro lands beside it and a rocket flies off at a tilt. */
export const fireFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('candle', 'candle', 200, 400, 0, { z: 40 }),
    at('fuse', 'fuse', 275, 378, 0, { z: 40 }),
    at('charge', 'dynamite', 350, 366, 0, { z: 40 }),
    at('floor', 'beam', 440, 400, 0, { z: 40 }),
    at('crate', 'crate', 440, 368, 0, { z: 40 }),
    at('ball', 'ball', 400, 340, 0, { z: 90 }),
    at('nitro', 'nitro', 700, 100, 0, { z: -30 }),
    at('landing', 'longBeam', 700, 560, 0, { z: -30 }),
    at('panel', 'brickPanel', 760, 500, 0, { z: -30 }),
    at('marble', 'marble', 660, 540, 0, { z: -28 }),
    at('flame', 'candle', 900, 520, 0, { z: 20 }),
    at('rocket', 'rocket', 900, 470, 0, { z: 20, q: [0.1, 0, 0.1, Math.sqrt(0.98)] }),
  ],
  links: [],
};
