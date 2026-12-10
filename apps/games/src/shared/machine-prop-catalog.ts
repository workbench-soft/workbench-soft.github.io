import { payload, structure, type PartSpec } from './machine-materials.ts';
import { cup } from './machine-pipe-geometry.ts';
import type { PropProfile } from './machine-prop-profile.ts';
import { propCopy } from '../kinetic/prop-copy.ts';

const en = propCopy('en');
type Named = keyof typeof en.detail;

function ball(kind: Named, size: number, color: string, density: number, bounce: number, prop?: PropProfile) {
  return { ...payload(en[kind], size, size, color, true, density, bounce), detail: en.detail[kind], prop } as PartSpec;
}

function fragile(kind: Named, w: number, h: number, color: string, impulse: number, extra: Partial<PartSpec>) {
  const prop: PropProfile = { mode: 'fragile', impulse };
  return { ...payload(en[kind], w, h, color, false, 0.5, 0.05), ...extra, prop, detail: en.detail[kind] } as PartSpec;
}

export const PROP_PARTS = {
  superBall: ball('superBall', 30, '#ef476f', 0.9, 0.92, { mode: 'ball', boost: 1.08, top: 14 }),
  billiardBall: ball('billiardBall', 36, '#2a9d8f', 1.2, 0.9, { mode: 'ball', gravity: 0 }),
  ironBall: ball('ironBall', 44, '#5c677d', 7, 0),
  beachBall: ball('beachBall', 64, '#ffd166', 0.08, 0.55, { mode: 'ball', gravity: 0.35 }),
  cannonball: ball('cannonball', 40, '#343a40', 9, 0.02),
  pellet: ball('pellet', 14, '#6c757d', 4, 0.1),
  scatterBumper: {
    ...structure(en.scatterBumper, 56, 56, '#f78c6b', 0.3, 0.95, true),
    prop: { mode: 'scatter', spread: 0.6 },
    detail: en.detail.scatterBumper,
  },
  aquarium: fragile('aquarium', 90, 64, '#8ecae6', 9, { fixtures: cup(90, 64, 6, true), density: 1.2 }),
  vase: fragile('vase', 30, 54, '#cdb4db', 2, {}),
  birdCage: fragile('birdCage', 80, 80, '#d4a373', 14, { fixed: true, fixtures: cup(80, 80, 5, true) }),
  trapdoor: {
    ...payload(en.trapdoor, 120, 18, '#b08968'),
    category: 'Structure',
    pivot: true,
    pivotOffset: -50,
    pivotTravel: { min: 0, max: 1.5 },
    releaseLatch: true,
    signal: 'actuator',
    detail: en.detail.trapdoor,
  },
} as const satisfies Record<string, PartSpec>;
