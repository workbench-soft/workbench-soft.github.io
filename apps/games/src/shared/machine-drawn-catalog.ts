import { drawnPathCopy } from '../kinetic/drawn-path-copy.ts';
import { structure, type PartSpec } from './machine-materials.ts';

const en = drawnPathCopy('en');

export const DRAWN_PARTS = {
  drawnChute: {
    ...structure(en.drawnChute, 240, 86, '#d8a657', 0.35, 0.1),
    drawn: true,
    detail: en.detail.drawnChute,
  },
} as const satisfies Record<string, PartSpec>;
