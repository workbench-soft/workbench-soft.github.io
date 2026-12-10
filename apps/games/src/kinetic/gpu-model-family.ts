import { PARTS, type Kind } from '../shared/machine.ts';
import { surfaceClass } from './gpu-surface-finish.ts';
import type { PartSpec } from '../shared/machine-materials.ts';

/** The 3D model each part family gets; chosen from registry fields so new kinds need no code. */
export type ModelFamily =
  | 'hamster'
  | 'sphere'
  | 'compound'
  | 'gear'
  | 'pulley'
  | 'wheel'
  | 'disc'
  | 'conveyor'
  | 'lever'
  | 'field'
  | 'pneumatic'
  | 'slider'
  | 'sensor'
  | 'circuit'
  | 'arm'
  | 'crate'
  | 'domino'
  | 'track'
  | 'wall'
  | 'block';

export type MaterialClass = 'wood' | 'metal' | 'brass' | 'rubber' | 'glass' | 'plastic' | 'foam' | 'stone' | 'ice';

export const MATERIAL_CLASSES: readonly MaterialClass[] = [
  'wood',
  'metal',
  'brass',
  'rubber',
  'glass',
  'plastic',
  'foam',
  'stone',
  'ice',
];

export function familyOf(kind: Kind, spec: PartSpec = PARTS[kind]): ModelFamily {
  if (kind === 'hamster' || kind === 'switchedHamster') return 'hamster';
  if (spec.sphere) return 'sphere';
  if (spec.fixtures) return 'compound';
  if (spec.transmission === 'gear' || spec.ratchet) return 'gear';
  if (spec.transmission) return 'pulley';
  if (spec.round) return spec.motor !== undefined ? 'wheel' : 'disc';
  if (spec.belt !== undefined) return 'conveyor';
  if (spec.pivot) return 'lever';
  if (spec.field) return 'field';
  if (spec.pneumatic) return 'pneumatic';
  if (spec.slide) return 'slider';
  if (spec.sensorMode || spec.signal === 'sensor') return 'sensor';
  if (spec.signal) return 'circuit';
  if (spec.motor !== undefined) return 'arm';
  const name = spec.name.toLowerCase();
  if (spec.category === 'Payload') return /crate|cube/.test(name) ? 'crate' : /domino/.test(name) ? 'domino' : 'block';
  if (spec.w >= spec.h * 2.5) return 'track';
  return spec.h >= spec.w * 2.5 ? 'wall' : 'block';
}

const MATERIAL_WORDS: readonly [MaterialClass, RegExp][] = [
  ['glass', /\bglass\b/],
  ['ice', /\bice\b/],
  ['brass', /brass|bell|gong/],
  [
    'metal',
    /steel|iron|metal|bearing|rail|magnet|repeller|bracket|winch|gear|pinion|pulley|flywheel|clutch|\brack\b|carriage|lifting block|hamster/,
  ],
  ['rubber', /rubber|bouncer|bumper|grip|squeak|trampoline|post|balloon/],
  ['foam', /foam|felt|cushion|padded|cork/],
  ['stone', /brick/],
  [
    'wood',
    /wood|timber|crate|domino|lever|seesaw|door|pendulum|chute|funnel|tunnel|corner|basket|shelf|platform|ramp|beam|wall|track|sizing/,
  ],
];

/** The 2D finish table wins, so Canvas and 3D agree; part names refine and cover the rest. */
export function materialOf(kind: Kind, spec: PartSpec = PARTS[kind]): MaterialClass {
  const name = spec.name.toLowerCase();
  const named = MATERIAL_WORDS.find(([, words]) => words.test(name))?.[0] ?? 'plastic';
  const explicit = surfaceClass(kind);
  if (explicit === 'standard') return named;
  if (explicit === 'soft') return 'foam';
  return explicit;
}
