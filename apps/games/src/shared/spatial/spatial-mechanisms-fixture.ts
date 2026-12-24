import type { Blueprint } from '../machine.ts';
import { at, wire } from './spatial-parity.ts';

/** One part of each new mechanism, turned into depth, powered by one clock. */
export const mechanismsFixture: Blueprint = {
  space: 'spatial',
  parts: [
    at('floor', 'beam', 700, 520, 0, { z: 60 }),
    at('clock', 'clock', 80, 80, 0, { z: 60 }),
    at('glove', 'springGlove', 100, 300, 0, { z: 60, q: [0, 0.2, 0, Math.sqrt(0.96)] }),
    at('target', 'crate', 170, 300, 0, { z: 60 }),
    at('door', 'trapdoor', 300, 300, 0, { z: 60, q: [0, 0.2, 0, Math.sqrt(0.96)] }),
    at('launcher', 'springCatapult', 460, 300, 0, { z: 60 }),
    at('pusher', 'cyclingPusher', 700, 470, 0, { z: 60 }),
    at('bumper', 'springBumper', 860, 400, 0, { z: 60 }),
    at('ball', 'ball', 860, 300, 0, { z: 60 }),
    at('balloon', 'balloon', 80, 500, 0, { z: 100 }),
  ],
  links: ['glove', 'door', 'launcher'].map((id) => wire('clock', id)),
};
