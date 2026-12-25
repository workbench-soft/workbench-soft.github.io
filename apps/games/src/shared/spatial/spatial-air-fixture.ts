import type { Blueprint } from '../machine.ts';
import { at } from './spatial-parity.ts';

/** A weight squeezes a bellows that points into the depth; a candle lifts a hot-air balloon. */
export const airFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('weight', 'steel', 200, 100, 0, { z: 0 }),
    at('bellows', 'bellows', 200, 380, 0, { z: 0, q: [0, 0.6, 0, 0.8] }),
    at('shelf', 'shortBeam', 230, 410, 0, { z: -100 }),
    at('cork', 'cork', 230, 388, 0, { z: -100 }),
    at('perch', 'shortBeam', 600, 300, 0, { z: 50 }),
    at('balloon', 'hotAirBalloon', 600, 264, 0, { z: 50 }),
    at('candle', 'candle', 600, 400, 0, { z: 50 }),
  ],
  links: [],
};
