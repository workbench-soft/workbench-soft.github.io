import { payload, structure, type PartSpec } from './machine-materials.ts';
import type { AnimalProfile } from './machine-animal-profile.ts';
import { animalCopy } from '../kinetic/animal-copy.ts';

const en = animalCopy('en');
type Name = keyof typeof en.detail;

function creature(kind: Name, w: number, h: number, color: string, density: number, animal: AnimalProfile) {
  return {
    ...payload(en[kind], w, h, color, false, density, 0.05),
    animal,
    detail: en.detail[kind],
  } satisfies PartSpec;
}

// G06 animals (#1637): original creatures with simple, deterministic minds.
export const ANIMAL_PARTS = {
  mouse: creature('mouse', 28, 14, '#9a8f86', 0.6, { mode: 'mouse', speed: 2.2, sight: 400 }),
  cat: creature('cat', 56, 32, '#e09b4f', 0.8, {
    mode: 'cat',
    speed: 3,
    sight: 420,
    pounce: 90,
    scare: 4,
    fleeTicks: 120,
  }),
  pedestrian: creature('pedestrian', 22, 56, '#5e7fb0', 0.9, {
    mode: 'pedestrian',
    speed: 1.4,
    stunFall: 7,
    stunTicks: 180,
  }),
  foodCan: creature('foodCan', 24, 26, '#c8ced6', 1.2, { mode: 'food' }),
  canOpener: {
    ...structure(en.canOpener, 40, 18, '#7d8790', 0.5, 0.1),
    category: 'Power',
    signal: 'actuator',
    animal: { mode: 'opener', reach: 60 },
    detail: en.detail.canOpener,
  },
} as const satisfies Record<string, PartSpec>;
