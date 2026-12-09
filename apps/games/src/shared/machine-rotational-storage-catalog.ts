import { structure, type PartSpec } from './machine-materials.ts';

export const ROTATIONAL_STORAGE = {
  flywheel: {
    ...structure('Flywheel', 96, 96, '#9eaac8', 0.84, 0.08, true),
    category: 'Power',
    transmission: 'belt',
    density: 7.2,
    detail: 'A heavy free rotor stores angular momentum. Connect it by belt to carry motion through a pause in drive.',
  },
  ratchetPulley: {
    ...structure('Ratchet pulley', 64, 64, '#c99d72', 0.84, 0.08, true),
    category: 'Power',
    transmission: 'belt',
    ratchet: Math.PI / 12,
    detail: 'Runs counterclockwise. Reverse loading takes up at most one tooth before the catch holds.',
  },
} as const satisfies Record<string, PartSpec>;
