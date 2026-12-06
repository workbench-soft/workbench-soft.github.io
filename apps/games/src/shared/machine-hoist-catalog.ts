import { structure, type PartSpec } from './machine-materials.ts';

export const HOIST_PARTS = {
  reversibleWinch: {
    ...structure('Reversible cable winch', 56, 56, '#a3cbbd', 0.45, 0.18, true),
    category: 'Power',
    signal: 'actuator',
    winch: { speed: 60, force: 160, minimum: 70, payout: 180 },
    detail:
      'Connect one signal: high reels in, low pays out; disconnected holds the spool. Up to 180 px extra cable, capped at 480 px.',
  } as PartSpec,
  lightWinch: {
    ...structure('Fast cable winch', 48, 48, '#e4b67d', 0.45, 0.18, true),
    category: 'Power',
    winch: { speed: 100, force: 45, minimum: 60 },
    detail: 'Reels in a rope at up to 100 px/s with a maximum pulling force of 45 N.',
  } as PartSpec,
  heavyWinch: {
    ...structure('Heavy cable winch', 56, 56, '#a4b9d5', 0.45, 0.18, true),
    category: 'Power',
    winch: { speed: 50, force: 160, minimum: 70 },
    detail: 'Reels in a rope at up to 50 px/s with a maximum pulling force of 160 N.',
  } as PartSpec,
  liftingBlock: {
    ...structure('Counterweight lifting block', 124, 20, '#d2b38a'),
    detail: 'Connect two loose loads below its two ports. A heavier load can lift a lighter one at a 1:1 ratio.',
  } as PartSpec,
} as const;
