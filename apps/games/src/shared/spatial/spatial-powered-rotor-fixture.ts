import type { Blueprint } from '../machine.ts';

// Sample once while the clock is high and once while both axles are coasting.
export const POWERED_ROTOR_CHECKPOINTS = [15, 45] as const;

export const poweredRotorFixture: Blueprint = {
  space: 'spatial',
  parts: [
    { id: 'clock', kind: 'clock', x: 120, y: 120, z: 60, a: 0 },
    { id: 'gear', kind: 'switchedGear', x: 400, y: 400, z: 60, a: 0, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] },
    { id: 'pulley', kind: 'switchedPulley', x: 560, y: 400, z: 100, a: 0, q: [Math.SQRT1_2, 0, 0, Math.SQRT1_2] },
  ],
  links: [
    { id: 'gear-power', from: 'clock', to: 'gear', type: 'wire', length: 0 },
    { id: 'pulley-power', from: 'clock', to: 'pulley', type: 'wire', length: 0 },
  ],
};
