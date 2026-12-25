import type { Blueprint } from '../machine.ts';
import { at, wire } from './spatial-parity.ts';

/** A falling ball turns a socket on; its strip feeds a tilted toaster, a loaded one, a vacuum and a lamp. */
export const householdFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('ball', 'steel', 100, 120, 0, { z: 20 }),
    at('socket', 'wallSocket', 100, 300, 0, { z: 20 }),
    at('strip', 'powerStrip', 220, 300, 0, { z: 20 }),
    at('toaster', 'toaster', 340, 400, 0, { z: -40, q: [0.1, 0, 0, Math.sqrt(0.99)] }),
    at('loaded', 'toaster', 460, 400, 0, { z: 40 }),
    at('crumb', 'cork', 460, 362, 0, { z: 40 }),
    at('floor', 'longBeam', 700, 420, 0, { z: 0 }),
    at('vacuum', 'vacuumCleaner', 600, 380, 0, { z: 0 }),
    at('cork', 'cork', 730, 393, 0, { z: 0 }),
    at('lamp', 'deskLamp', 860, 300, 0, { z: 60 }),
    at('weight', 'marble', 860, 390, 0, { z: 60 }),
  ],
  links: [
    wire('socket', 'strip'),
    wire('strip', 'toaster'),
    wire('strip', 'loaded'),
    wire('strip', 'vacuum'),
    wire('strip', 'lamp'),
    { id: 'cord', from: 'lamp', to: 'weight', type: 'rope', length: 150 },
  ],
};
