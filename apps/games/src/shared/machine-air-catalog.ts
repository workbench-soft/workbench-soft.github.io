import { payload, structure, type PartSpec } from './machine-materials.ts';
import type { AirProfile } from './machine-air-profile.ts';
import { fill } from '../kinetic/i18n/define.ts';
import { airCopy, airSeconds } from '../kinetic/air-copy.ts';

const en = airCopy('en');
const bellows = { mode: 'bellows', range: 6, strength: 160, cone: 0.6, push: 1, puffTicks: 40 } as const;
const hot = { mode: 'hot', lift: 1.3, reach: 160, warmTicks: 60, coolTicks: 600 } as const;
const text = (kind: keyof typeof en.detail, air: AirProfile) => fill(en.detail[kind], { seconds: airSeconds(air) });

// G09 air (#1637): a pressed puff and warm lift over a flame. The G11 kettle gets its steam jet.
export const AIR_PARTS = {
  bellows: {
    ...structure(en.bellows, 60, 24, '#8a5a3c', 0.6, 0.1),
    category: 'Power',
    air: bellows,
    detail: text('bellows', bellows),
  },
  hotAirBalloon: {
    ...payload(en.hotAirBalloon, 56, 56, '#e86a3a', true, 0.2, 0.2),
    air: hot,
    detail: text('hotAirBalloon', hot),
  },
} as const satisfies Record<string, PartSpec>;
