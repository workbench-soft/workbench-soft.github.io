import type { Blueprint } from '../machine.ts';
import { at } from './spatial-parity.ts';

const across: [number, number, number, number] = [0, -Math.SQRT1_2, 0, Math.SQRT1_2];

/** A cart runs into depth, a wind-up toy carries a ball, a mouse smells cheese, a jumper hops, a cart turns a drum. */
export const toysFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('road', 'longBeam', 100, 335, 0, { z: 0, q: across }),
    at('cart', 'toyRoadster', 100, 300, 0, { z: -60, q: across }),
    at('floor', 'longBeam', 400, 335, 0, { z: 40 }),
    at('windup', 'cargoWindup', 330, 300, 0, { z: 40 }),
    at('cargo', 'ball', 330, 250, 0, { z: 40 }),
    at('lane', 'longBeam', 400, 335, 0, { z: -40 }),
    at('mouse', 'baitMouse', 340, 305, 0, { z: -40 }),
    at('cheese', 'toyCheese', 460, 314, 0, { z: -40 }),
    at('pad', 'shortBeam', 640, 335, 0, { z: 0 }),
    at('jumper', 'springJumper', 640, 300, 0, { z: 0 }),
    at('drum', 'drumTreadmill', 860, 320, 0, { z: 0, q: across }),
    at('runner', 'toyRoadster', 860, 228, 0, { z: 0, q: across }),
  ],
  links: [],
};
