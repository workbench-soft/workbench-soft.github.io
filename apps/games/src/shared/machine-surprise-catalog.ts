import { payload, structure, type PartSpec } from './machine-materials.ts';
import type { SurpriseProfile } from './machine-surprise-profile.ts';
import { KETTLE_STEAM } from './machine-air-profile.ts';
import { surpriseCopy } from '../kinetic/surprise-copy.ts';

const en = surpriseCopy('en');
type Named = keyof typeof en.detail;

function fixed(kind: Named, w: number, h: number, color: string, surprise: SurpriseProfile, extra = {}) {
  return { ...structure(en[kind], w, h, color, 0.5, 0.1), ...extra, surprise, detail: en.detail[kind] } as PartSpec;
}

// A belt axle the box turns on: it counts turns, then opens.
function box(kind: Named, color: string, surprise: SurpriseProfile) {
  const spec = { ...structure(en[kind], 56, 56, color, 0.9, 0.12, true), category: 'Power' };
  return { ...spec, transmission: 'belt', surprise, detail: en.detail[kind] } as PartSpec;
}

// G11: scissors, a needle, a jack-in-the-box, a delay box, a wind-up toy and a kettle.
export const SURPRISE_PARTS = {
  scissors: fixed('scissors', 56, 20, '#c0c7d1', { mode: 'scissors', reach: 30 }, { signal: 'actuator' }),
  needle: fixed('needle', 8, 40, '#dfe3e8', { mode: 'needle' }),
  jackBox: box('jackBox', '#e76f51', { mode: 'box', aim: 'side', turns: 0.5, reach: 150, kick: 9 }),
  delayBox: box('delayBox', '#8d99ae', { mode: 'box', aim: 'up', turns: 3, reach: 90, kick: 8 }),
  windupToy: {
    ...payload(en.windupToy, 44, 26, '#f4a261', false, 1, 0.1),
    category: 'Power',
    friction: 0.6,
    surprise: { mode: 'windup', ticks: 300, speed: 2.5 },
    detail: en.detail.windupToy,
  } as PartSpec,
  kettle: fixed(
    'kettle',
    48,
    40,
    '#adb5bd',
    { mode: 'kettle', ticks: 120, reach: 90 },
    { signal: 'sensor', remoteSensor: true, air: KETTLE_STEAM },
  ),
} as const satisfies Record<string, PartSpec>;
