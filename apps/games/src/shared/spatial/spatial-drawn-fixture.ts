import type { Blueprint } from '../machine.ts';
import { chuteThrough } from '../walled3d/missions-c.ts';
import { at } from './spatial-parity.ts';

/** A ball and a marble ride one chute round a bend into the depth, then drop onto a floor. */
export const drawnChuteFixture: Blueprint = {
  space: 'spatial',
  parts: [
    chuteThrough('chute', [
      [100, 200, 0],
      [480, 270, 0],
      [480, 350, -260],
    ]),
    at('ball', 'ball', 200, 160, 0, { z: 0 }),
    at('marble', 'marble', 130, 150, 0, { z: 6 }),
    at('floor', 'longBeam', 494, 620, 0, { z: -470 }),
  ],
  links: [],
};
