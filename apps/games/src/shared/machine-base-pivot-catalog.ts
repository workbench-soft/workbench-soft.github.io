import { payload, type PartSpec } from './machine-materials.ts';

export const BASE_PIVOTS = {
  lever: {
    ...payload('Pivot lever', 170, 18, '#e5c486'),
    pivot: true,
    category: 'Structure',
    detail: 'Turns around its fixed central axle under the weight of objects.',
  } as PartSpec,
  seesaw: {
    ...payload('Long seesaw', 230, 20, '#b7cbe5'),
    pivot: true,
    category: 'Structure',
    ropeEnds: true,
    detail: 'A longer balanced lever with a central pivot.',
  } as PartSpec,
} as const;
