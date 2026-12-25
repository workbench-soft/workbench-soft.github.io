import type { Blueprint, Link } from '../machine.ts';
import { at } from './spatial-parity.ts';

const strand = (from: string, to: string, type: 'hoistLeft' | 'hoistRight', length = 200): Link => ({
  id: from + to,
  from,
  to,
  type,
  length,
});

/** A taut block across the depth, a slack one above a ledge, and a double lift whose load meets its block. */
export const hoistsFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('block', 'liftingBlock', 200, 100, 0, { z: 0, q: [0, -Math.SQRT1_2, 0, Math.SQRT1_2] }),
    at('heavy', 'weight', 200, 300, 0, { z: -48 }),
    at('light', 'ball', 200, 300, 0, { z: 48 }),
    at('slack', 'slackLiftingBlock', 480, 100, 0, { z: 40 }),
    at('sinker', 'weight', 432, 300, 0, { z: 40 }),
    at('ledge', 'shortBeam', 528, 330, 0, { z: 40 }),
    at('cargo', 'ball', 528, 300, 0, { z: 40 }),
    at('double', 'ratioLift', 760, 100, 0, { z: -40 }),
    at('driver', 'weight', 712, 300, 0, { z: -40 }),
    at('lifted', 'ball', 808, 300, 0, { z: -40 }),
  ],
  links: [
    strand('block', 'heavy', 'hoistLeft'),
    strand('block', 'light', 'hoistRight'),
    strand('slack', 'sinker', 'hoistLeft'),
    strand('slack', 'cargo', 'hoistRight'),
    strand('double', 'driver', 'hoistLeft'),
    strand('double', 'lifted', 'hoistRight'),
  ],
};
