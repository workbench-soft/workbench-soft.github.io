import { structure } from './machine-materials.ts';

export const GUIDE_VARIANTS = {
  extendedRail: {
    ...structure('Extended steel rail', 280, 16, '#9bbbd2', 0.35, 0.18),
    detail: 'Long fixed steel guide that bridges wider gaps and supports loads away from its centre.',
  },
  thinGuide: {
    ...structure('Thin steel guide', 150, 8, '#c2d1dc', 0.35, 0.18),
    detail: 'Thin fixed steel guide for compact passages with limited vertical clearance.',
  },
} as const;
