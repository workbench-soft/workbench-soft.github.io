import type { Blueprint, Link } from '../machine.ts';
import { at, wire } from './spatial-parity.ts';

const link = (from: string, to: string, type: Link['type'], length: number): Link => ({
  id: from + to,
  from,
  to,
  type,
  length,
});
const tilt: [number, number, number, number] = [0, Math.SQRT1_2, 0, Math.SQRT1_2];

/** A clocked gear drives a rack to its end, a clocked pulley turns a ratchet, and a chain swings through depth. */
export const drivesFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('clock', 'clock', 100, 120, 0, { z: 0 }),
    at('rack', 'rackRail', 300, 300, 0, { z: 0 }),
    at('pinion', 'gearDrive', 300, 344, 0, { z: 0 }),
    at('pulley', 'switchedPulley', 640, 300, 0, { z: 0, q: tilt }),
    at('ratchet', 'ratchetPulley', 640, 300, 0, { z: 140, q: tilt }),
    at('hook', 'ropeAnchor', 820, 120, 0, { z: 0 }),
    at('bead', 'chainBead', 820, 150, 0, { z: 30 }),
    at('link', 'heavyChainLink', 850, 150, 0, { z: 60 }),
    at('load', 'ball', 850, 180, 0, { z: 90 }),
  ],
  links: [
    wire('clock', 'pulley'),
    link('pinion', 'rack', 'rack', 44),
    link('pulley', 'ratchet', 'belt', 140),
    link('hook', 'bead', 'rope', 43),
    link('bead', 'link', 'rope', 44),
    link('link', 'load', 'rope', 44),
  ],
};
