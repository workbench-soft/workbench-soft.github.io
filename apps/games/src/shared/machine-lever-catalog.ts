import { payload, type PartSpec } from './machine-materials.ts';

function hinged(name: string, color: string, offset: number, limit: number, detail: string): PartSpec {
  return {
    ...payload(name, 180, 18, color),
    category: 'Structure',
    pivot: true,
    pivotOffset: offset,
    pivotLimit: limit,
    detail,
  };
}

export const LEVERS = {
  offsetLever: hinged('Offset lever', '#e5b96e', -60, 1.25, 'A long right arm falls under gravity around a left axle.'),
  reverseOffsetLever: hinged('Reverse offset lever', '#b5c7e7', 60, 1.25, 'A long left arm falls around a right axle.'),
  limitedHinge: hinged('Limited hinge', '#9dc7bb', -60, 0.45, 'A hinged arm with a narrow, mechanical swing limit.'),
} as const;
