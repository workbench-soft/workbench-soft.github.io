import { payload, type PartSpec } from './machine-materials.ts';

export const RELEASE_LATCHES = {
  releaseLatch: {
    ...payload('Gravity release latch', 160, 18, '#d9b572'),
    category: 'Structure',
    pivot: true,
    pivotOffset: -60,
    pivotLimit: 1.25,
    releaseLatch: true,
    signal: 'actuator',
    detail: 'A hinged gate held at its starting angle until a HIGH release signal. Gravity swings it free until Reset.',
  } as PartSpec,
} as const;
