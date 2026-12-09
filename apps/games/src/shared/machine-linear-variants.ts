import { compoundDimensions } from './machine-compound-geometry.ts';
import { motor, payload, structure, type PartSpec } from './machine-materials.ts';

const camFixtures = [
  { x: 0, y: 0, w: 45, h: 44, angle: 0 },
  { x: 25, y: 0, w: 44, h: 30, angle: 0 },
  { x: 44, y: 0, w: 18, h: 18, angle: Math.PI / 4 },
];
const cam = compoundDimensions(camFixtures);

export const LINEAR_VARIANTS = {
  cyclingPusher: {
    ...payload('Cycling pusher', 30, 68, '#dbae7f', false, 1.2, 0.05),
    category: 'Power',
    slide: { travel: 105, speed: 82, force: 140 },
    reciprocating: true,
    detail: 'The bounded actuator reverses at each end of travel and repeats while the workshop runs.',
  },
  cyclingLift: {
    ...payload('Cycling lift', 26, 110, '#9ebec2', false, 1.15, 0.04),
    category: 'Power',
    slide: { travel: 96, speed: 52, force: 200 },
    reciprocating: true,
    detail: 'The wide lifting platform rises and returns repeatedly. Rotate it upward to lift cargo.',
  },
  camDrive: {
    ...motor('Lobed cam', cam.w, cam.h, '#c5a3d9', 2.2, false),
    fixtures: camFixtures,
    detail: 'The raised lobe converts rotation into a repeated lift when it contacts a follower.',
  },
  camFollower: {
    ...payload('Cam follower', 18, 58, '#adc9dd', false, 0.7, 0.07),
    category: 'Structure',
    slide: { travel: 56 },
    detail: 'A short free slider. Mount it above a cam to follow the lobe and return under gravity.',
  },
  compactConveyor: {
    ...structure('Compact conveyor', 88, 16, '#a2c8d8', 1.15),
    category: 'Power',
    belt: 2.5,
    detail: 'Moves light cargo across a narrow gap without occupying the space of a full conveyor.',
  },
} as const satisfies Record<string, PartSpec>;
