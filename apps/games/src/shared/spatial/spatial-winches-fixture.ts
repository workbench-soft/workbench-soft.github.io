import type { Blueprint } from '../machine.ts';
import { at, wire } from './spatial-parity.ts';

const rope = (from: string, to: string, length: number) => ({ id: from + to, from, to, length, type: 'rope' as const });

/** Three winches and a slack rope, with loads at other depths than their anchors. */
export const winchesFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('clock', 'clock', 80, 80, 0, { z: 60 }),
    at('light', 'lightWinch', 200, 100, 0, { z: 60 }),
    at('ball', 'ball', 200, 340, 0, { z: 100 }),
    at('heavy', 'heavyWinch', 400, 100, 0, { z: 60 }),
    at('weight', 'weight', 440, 340, 0, { z: 60 }),
    at('reversible', 'reversibleWinch', 640, 100, 0, { z: 60 }),
    at('crate', 'crate', 640, 260, 0, { z: 90 }),
    at('slack', 'longSlackAnchor', 840, 100, 0, { z: 60 }),
    at('marble', 'marble', 840, 160, 0, { z: 120 }),
  ],
  links: [
    rope('light', 'ball', 244),
    rope('heavy', 'weight', 244),
    rope('reversible', 'crate', 163),
    rope('slack', 'marble', 179),
    wire('clock', 'reversible'),
  ],
};
