import type { Blueprint } from '../machine.ts';
import { at, wire } from './spatial-parity.ts';

/** A clocked cannon fires into the depth at a crate, and a falling ball pulls the trigger of a toy gun. */
export const launchersFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('clock', 'clock', 120, 300, 0, { z: 0 }),
    at('cannon', 'cannon', 300, 377, 0, { z: 0, q: [0, 0.3, 0, Math.sqrt(0.91)] }),
    at('floor', 'longBeam', 300, 400, 0, { z: 0 }),
    at('far', 'longBeam', 440, 460, 0, { z: -110 }),
    at('crate', 'crate', 440, 430, 0, { z: -110 }),
    at('gun', 'toyGun', 700, 200, 0, { z: 40 }),
    at('ball', 'ball', 700, 240, 0, { z: 40 }),
  ],
  links: [wire('clock', 'cannon'), { id: 'cord', from: 'gun', to: 'ball', length: 80, type: 'rope' }],
};
