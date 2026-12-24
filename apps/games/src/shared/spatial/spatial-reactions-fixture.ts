import type { Blueprint } from '../machine.ts';
import { at } from './spatial-parity.ts';

const belt = (from: string, to: string) => ({ id: from + to, from, to, type: 'belt' as const, length: 0 });

/** Bouncing, breaking and scattering parts beside clocked and belt-driven runners. */
export const reactionsFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('floor', 'beam', 140, 500, 0, { z: 60 }),
    at('super', 'superBall', 110, 200, 0, { z: 60 }),
    at('vase', 'vase', 170, 300, 0, { z: 60 }),
    at('scatter', 'scatterBumper', 300, 400, 0, { z: 60, q: [0, 0.2, 0, Math.sqrt(0.96)] }),
    at('marble', 'marble', 294, 200, 0, { z: 62 }),
    at('mouse', 'bumpRunner', 420, 400, 0, { z: 60 }),
    at('drop', 'marble', 412, 250, 0, { z: 60 }),
    at('wheel', 'runnerWheel', 540, 300, 0, { z: 60 }),
    at('fan', 'beltFan', 660, 300, 0, { z: 60 }),
    at('mill', 'windmill', 780, 300, 0, { z: 60 }),
    at('crank', 'handCrank', 900, 300, 0, { z: 60, switchOn: true }),
  ],
  links: [belt('wheel', 'fan')],
};
