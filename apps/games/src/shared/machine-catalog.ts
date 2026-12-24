import { TOY_PARTS } from './machine-toy-catalog.ts';
import { GOAL_PARTS } from './machine-goal-catalog.ts';
import { FIELD_PARTS } from './machine-field-catalog.ts';
import { BALLOON_PARTS } from './machine-balloon-catalog.ts';
import { PNEUMATIC_PARTS } from './machine-pneumatic-catalog.ts';
import { BUTTON_PARTS } from './machine-button-catalog.ts';
import { SPRING_PARTS } from './machine-spring-catalog.ts';
import { CABLE_VARIANTS } from './machine-cable-variants.ts';
import { HOIST_PARTS } from './machine-hoist-catalog.ts';
import { LINEAR_VARIANTS } from './machine-linear-variants.ts';
import { LINEAR_PARTS } from './machine-linear-catalog.ts';
import { IMPACT_TRIGGERS } from './machine-impact-trigger-catalog.ts';
import { PIVOT_VARIANTS } from './machine-pivot-variants.ts';
import { LEVERS } from './machine-lever-catalog.ts';
import { TRANSMISSIONS } from './machine-transmission-catalog.ts';
import { CIRCUIT_PARTS } from './machine-circuit-catalog.ts';
import { BASE_DRIVES } from './machine-base-drive-catalog.ts';
import { BASE_PIVOTS } from './machine-base-pivot-catalog.ts';
import { CONTACT_SURFACES } from './machine-contact-surface-catalog.ts';
import { PAYLOAD_VARIANTS } from './machine-payload-variants.ts';
import { WOOD_PAYLOADS } from './machine-wood-payload-catalog.ts';
import { SHAPED_GUIDES } from './machine-shaped-guide-catalog.ts';
import { GUIDE_VARIANTS } from './machine-guide-variants.ts';
import { BRAKING_SURFACES } from './machine-braking-catalog.ts';
import { RELEASE_LATCHES } from './machine-release-latch-catalog.ts';
import { DRAWN_PARTS } from './machine-drawn-catalog.ts';
import { SLACK_HOISTS } from './machine-slack-hoist-catalog.ts';
import { DEVICE_PARTS } from './machine-device-catalog.ts';
import { motor, payload, structure } from './machine-materials.ts';

export const PARTS = {
  ball: payload('Brass ball', 44, 44, '#f6b85b', true),
  crate: payload('Wooden crate', 48, 48, '#d99160'),
  domino: payload('Domino', 16, 64, '#e4d0a0'),
  beam: structure('Platform', 150, 16, '#a4b9ca'),
  ramp: structure('Ramp', 150, 16, '#8cbfb0'),
  bumper: structure('Bouncer', 80, 18, '#f18a9b', 0.45, 1),
  wheel: motor('Motor wheel', 76, 76, '#81a8f5', -2.4),
  paddle: motor('Motor arm', 124, 18, '#bca4f8', 1.6, false),
  marble: payload('Glass marble', 28, 28, '#8dd9e9', true, 1.3, 0.35),
  steel: payload('Steel bearing', 34, 34, '#c9d8ea', true, 4, 0.1),
  rubber: payload('Rubber ball', 40, 40, '#f5a1c7', true, 0.5, 0.82),
  bowling: payload('Bowling ball', 60, 60, '#786dc8', true, 3, 0.12),
  cork: payload('Cork ball', 38, 38, '#d7b077', true, 0.25, 0.25),
  weight: payload('Iron weight', 38, 50, '#8195b3', false, 5, 0.05),
  brick: payload('Brick', 64, 28, '#bf745c', false, 2.5, 0.08),
  block: payload('Foam block', 62, 62, '#aee5a5', false, 0.15, 0.32),
  dominoTall: payload('Tall domino', 14, 92, '#f1d89a'),
  dominoHeavy: payload('Heavy domino', 24, 54, '#b8b9ca', false, 3),
  rail: structure('Steel rail', 150, 16, '#a4d5f1', 0.35),
  timber: structure('Timber track', 150, 16, '#c6936a', 0.65),
  grip: structure('Grip track', 150, 16, '#8ec9a0', 1.1),
  ice: structure('Ice slide', 150, 16, '#a6e8f6', 0.02),
  shortBeam: structure('Short beam', 80, 16, '#93afc6'),
  longBeam: structure('Long beam', 230, 18, '#b1c3d3'),
  wall: structure('Wall', 22, 150, '#adb9cb'),
  ropeAnchor: {
    ...structure('Rope anchor', 24, 24, '#d9b87e', 0.45, 0.18, true),
    detail: 'Connect to a loose payload. The rope keeps its original maximum length and never pushes.',
  },
  peg: structure('Steel peg', 28, 28, '#cfdfef', 0.3, 0.2, true),
  post: structure('Rubber post', 45, 45, '#e6a1b1', 0.8, 0.7, true),
  trampoline: structure('Trampoline', 120, 18, '#eeb38d', 0.7, 0.95),
  cushion: structure('Impact cushion', 110, 24, '#9eb4e8', 0.9, 0.02),
  hamster: motor('Hamster wheel', 94, 94, '#e3b77e', -3.2),
  reverseWheel: motor('Reverse wheel', 76, 76, '#8bd8b7', 2.4),
  fastWheel: motor('Speed roller', 54, 54, '#e6a85f', -6),
  slowWheel: motor('Torque roller', 110, 110, '#aab5f0', -0.9),
  reverseArm: motor('Reverse arm', 124, 18, '#e3a8e8', -1.6, false),
  longArm: motor('Crank arm', 180, 20, '#edca88', 0.85, false),
  spinner: motor('Spinner', 90, 12, '#89d5de', 5, false),
  ...BASE_DRIVES,
  ...BASE_PIVOTS,
  ...FIELD_PARTS,
  ...BALLOON_PARTS,
  ...PNEUMATIC_PARTS,
  ...BUTTON_PARTS,
  ...LEVERS,
  ...LINEAR_PARTS,
  ...HOIST_PARTS,
  ...SPRING_PARTS,
  ...CIRCUIT_PARTS,
  ...TRANSMISSIONS,
  ...WOOD_PAYLOADS,
  ...GUIDE_VARIANTS,
  ...BRAKING_SURFACES,
  ...RELEASE_LATCHES,
  ...PAYLOAD_VARIANTS,
  ...SHAPED_GUIDES,
  ...CONTACT_SURFACES,
  ...PIVOT_VARIANTS,
  ...IMPACT_TRIGGERS,
  ...LINEAR_VARIANTS,
  ...CABLE_VARIANTS,
  ...GOAL_PARTS,
  ...TOY_PARTS,
  ...SLACK_HOISTS,
  ...DEVICE_PARTS,
  ...DRAWN_PARTS,
} as const;
