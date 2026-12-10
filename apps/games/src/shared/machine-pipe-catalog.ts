import { compoundDimensions, type FixtureBox } from './machine-compound-geometry.ts';
import { structure, payload, type PartSpec } from './machine-materials.ts';
import { bentPipe, cup, straightPipe, teePipe } from './machine-pipe-geometry.ts';
import type { PropProfile } from './machine-prop-profile.ts';
import { propCopy } from '../kinetic/prop-copy.ts';

const en = propCopy('en');
type Named = keyof typeof en.detail;

// A fixed compound part sized to its walls.
function walled(kind: Named, color: string, fixtures: FixtureBox[], prop: PropProfile): PartSpec {
  const { w, h } = compoundDimensions(fixtures);
  return { ...structure(en[kind], w, h, color, 0.3, 0.12), fixtures, prop, detail: en.detail[kind] };
}

const pipe = (flow?: number): PropProfile => ({ mode: 'pipe', ...(flow ? { flow } : {}) });
const container: PropProfile = { mode: 'container' };

export const PIPE_PARTS = {
  pipeStraight: { ...walled('pipeStraight', '#9fb3c4', straightPipe(160), pipe()), stretch: 'w' },
  pipeElbow: walled('pipeElbow', '#9fb3c4', bentPipe(Math.PI / 2, 70), pipe()),
  pipeBend: walled('pipeBend', '#9fb3c4', bentPipe(Math.PI / 4, 70), pipe()),
  pipeTee: walled('pipeTee', '#9fb3c4', teePipe(200, 50), pipe()),
  rushPipe: { ...walled('rushPipe', '#7fc6d9', straightPipe(200), pipe(30)), stretch: 'w' },
  ropeBucket: {
    ...payload(en.ropeBucket, 76, 64, '#b58a5c', false, 0.6, 0.05),
    fixtures: cup(76, 64, 6),
    prop: container,
    detail: en.detail.ropeBucket,
  },
  basket: walled('basket', '#c9a46b', cup(110, 56, 6), container),
  // The rims collide; the taller box is the zone the fill goal counts.
  hoopRing: {
    ...walled(
      'hoopRing',
      '#e07a5f',
      [-1, 1].map((s) => ({ x: s * 36, y: 0, w: 12, h: 8, angle: 0 })),
      container,
    ),
    h: 40,
  },
  goalBox: walled('goalBox', '#a98467', cup(96, 80, 8), container),
} as const satisfies Record<string, PartSpec>;
