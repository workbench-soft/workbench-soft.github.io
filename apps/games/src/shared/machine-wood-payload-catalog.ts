import { payload } from './machine-materials.ts';

export const WOOD_PAYLOADS = {
  woodBall: {
    ...payload('Wooden ball', 44, 44, '#c89a65', true, 0.55, 0.22),
    friction: 0.55,
    detail: 'Light wooden sphere with lower mass than brass at the same diameter; rolls through narrow guides.',
  },
  hardwoodCube: {
    ...payload('Hardwood cube', 48, 48, '#a87550', false, 0.85, 0.08),
    friction: 0.8,
    detail: 'Dense wooden cube with a rough face for high-grip stacking and sliding loads.',
  },
} as const;
