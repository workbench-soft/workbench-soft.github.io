import { payload, structure, type PartSpec } from './machine-materials.ts';
import { nailCopy } from '../kinetic/nail-copy.ts';

const en = nailCopy('en');

// G05: a nail pins a loose part where it is placed; planks and loose wheels hang on it.
export const NAIL_PARTS = {
  nail: {
    ...structure(en.nail, 14, 14, '#c9ccd1', 0.3, 0.1, true),
    nail: true,
    detail: en.detail.nail,
  },
  plank: {
    ...payload(en.plank, 200, 14, '#c8a173', false, 0.7, 0.1),
    category: 'Structure',
    stretch: 'w',
    ropeEnds: true,
    detail: en.detail.plank,
  },
  looseWheel: {
    ...payload(en.looseWheel, 64, 64, '#9aa5b1', true, 1, 0.2),
    category: 'Power',
    friction: 0.8,
    detail: en.detail.looseWheel,
  },
} as const satisfies Record<string, PartSpec>;
