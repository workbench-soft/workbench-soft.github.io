import type { Blueprint, Link } from '../machine.ts';
import { at, wire } from './spatial-parity.ts';

const hose = (from: string, to: string): Link => ({ id: from + to, from, to, type: 'hose', length: 120 });

/** A clock opens and vents a valve: one piston lifts a ball, a turned one pushes a crate into depth. */
export const pneumaticsFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('tank', 'strongCompressor', 100, 300, 0, { z: 0 }),
    at('clock', 'clock', 220, 180, 0, { z: 0 }),
    at('valve', 'airValve', 220, 300, 0, { z: 0 }),
    at('lift', 'pneumaticLift', 360, 360, -Math.PI / 2, { z: 40 }),
    at('ball', 'ball', 360, 320, 0, { z: 40 }),
    at('push', 'pneumaticPiston', 540, 360, 0, { z: -60, q: [0, -Math.SQRT1_2, 0, Math.SQRT1_2] }),
    at('floor', 'longBeam', 540, 412, 0, { z: 40, q: [0, -Math.SQRT1_2, 0, Math.SQRT1_2] }),
    at('crate', 'crate', 540, 380, 0, { z: -10 }),
  ],
  links: [hose('tank', 'valve'), hose('valve', 'lift'), hose('valve', 'push'), wire('clock', 'valve')],
};
