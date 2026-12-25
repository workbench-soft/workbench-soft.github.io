import type { Blueprint } from '../machine.ts';
import { at, wire } from './spatial-parity.ts';

const belt = (from: string, to: string) => ({ id: from + to, from, to, type: 'belt' as const, length: 0 });

/** Scissors drop a ball, a needle pops a balloon, two boxes open, a toy drives off and a kettle whistles. */
export const surpriseFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('anchor', 'ropeAnchor', 120, 100, 0, { z: 30 }),
    at('load', 'ball', 120, 220, 0, { z: 30 }),
    at('scissors', 'scissors', 120, 160, 0, { z: 30 }),
    at('switch', 'manualSwitch', 40, 100, 0, { z: 30, switchOn: true }),
    at('balloon', 'balloon', 260, 300, 0, { z: -20 }),
    at('needle', 'needle', 260, 240, 0, { z: -20 }),
    at('drive', 'pulleyDrive', 420, 400, 0, { z: 0 }),
    at('jack', 'jackBox', 560, 430, 0, { z: 0 }),
    at('box', 'delayBox', 420, 540, 0, { z: 0 }),
    at('marble', 'marble', 630, 440, 0, { z: 0 }),
    at('floor', 'longBeam', 640, 470, 0, { z: 0 }),
    at('track', 'longBeam', 800, 470, 0, { z: 120 }),
    at('toy', 'windupToy', 740, 444, 0, { z: 120 }),
    at('candle', 'candle', 900, 400, 0, { z: -80 }),
    at('kettle', 'kettle', 900, 350, 0, { z: -80, q: [0, 0.6, 0, 0.8] }),
  ],
  links: [
    { id: 'rope', from: 'anchor', to: 'load', type: 'rope', length: 120 },
    wire('switch', 'scissors'),
    belt('drive', 'jack'),
    belt('drive', 'box'),
  ],
};
