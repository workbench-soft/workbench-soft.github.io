import { structure, type PartSpec } from './machine-materials.ts';

export const HOIST_PARTS = {
  liftingBlock: {
    ...structure('Counterweight lifting block', 124, 20, '#d2b38a'),
    detail: 'Connect two loose loads below its two ports. A heavier load can lift a lighter one at a 1:1 ratio.',
  } as PartSpec,
} as const;
