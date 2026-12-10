import type { PARTS } from './machine-catalog.ts';

type Kind = keyof typeof PARTS;

/**
 * Pairs a W18 family declares for the library card "works with" list, in
 * both directions: a needle pops a balloon, a candle lights a fuse. Families
 * append their own lines when they add parts.
 */
export const GENRE_PAIRS: Partial<Record<Kind, readonly Kind[]>> = {
  conveyor: ['crate', 'ball'],
  trampoline: ['rubber', 'ball'],
  balloon: ['ropeAnchor'],
  candle: ['fuse', 'match', 'rocket'],
  fuse: ['dynamite', 'powderKeg'],
  flint: ['powderKeg', 'match'],
  detonator: ['dynamite'],
  dynamite: ['brickPanel', 'plankWall'],
  powderKeg: ['rocket', 'brickPanel'],
  pipeStraight: ['pipeElbow', 'ball'],
  pipeElbow: ['pipeBend', 'basket'],
  rushPipe: ['billiardBall', 'beachBall'],
  scatterBumper: ['superBall', 'vase'],
  trapdoor: ['manualSwitch', 'ironBall'],
  birdCage: ['cannonball', 'ironBall'],
  aquarium: ['billiardBall', 'cannonball'],
  ropeBucket: ['ropeAnchor', 'beachBall'],
  hoopRing: ['basket', 'cannonball'],
  nail: ['plank', 'looseWheel'],
  plank: ['nail', 'ropeAnchor'],
  looseWheel: ['nail', 'ball'],
  scissors: ['ropeAnchor', 'balloon'],
  needle: ['balloon'],
  jackBox: ['pulleyDrive', 'vase'],
  delayBox: ['pulleyDrive', 'ball'],
  windupToy: ['ball', 'shortBeam'],
  kettle: ['candle', 'scissors'],
};
