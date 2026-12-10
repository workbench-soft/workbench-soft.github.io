import { structure, type PartSpec } from './machine-materials.ts';
import type { LightProfile } from './machine-light-profile.ts';
import { fill } from '../kinetic/i18n/define.ts';
import { lightCopy } from '../kinetic/light-copy.ts';

const en = lightCopy('en');
type Name = keyof typeof en.detail;

function optic(kind: Name, w: number, h: number, color: string, light: LightProfile, detail = en.detail[kind]) {
  return { ...structure(en[kind], w, h, color, 0.5, 0.1), category: 'Power', light, detail } satisfies PartSpec;
}

const prism = { mode: 'prism', split: 0.35 } as const;
const lens = { mode: 'lens', focal: 120, burnTicks: 90 } as const;
const sensor = { signal: 'sensor', remoteSensor: true } as const;

// G10 light (#1637): sources, optics and receivers. Beams follow `traceLight`.
export const LIGHT_PARTS = {
  laser: { ...optic('laser', 56, 20, '#5d6b7a', { mode: 'laser' }), signal: 'actuator' },
  flashlight: optic('flashlight', 52, 24, '#e9c34a', { mode: 'torch', cone: 0.18, push: 1 }),
  sunWindow: optic('sunWindow', 96, 14, '#ffe9a6', { mode: 'sun' }),
  mirror: optic('mirror', 80, 8, '#cfe4f2', { mode: 'mirror' }),
  prism: optic('prism', 40, 40, '#bfe8ef', prism, fill(en.detail.prism, prism)),
  lightSensor: { ...optic('lightSensor', 36, 24, '#7fa36b', { mode: 'sensor' }), ...sensor },
  solarPanel: { ...optic('solarPanel', 72, 12, '#2f4c7a', { mode: 'sensor' }), ...sensor },
  magnifier: optic(
    'magnifier',
    64,
    10,
    '#d8eef7',
    lens,
    fill(en.detail.magnifier, { focal: lens.focal, seconds: lens.burnTicks / 60 }),
  ),
} as const satisfies Record<string, PartSpec>;
