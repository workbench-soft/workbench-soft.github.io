import { payload, type PartSpec } from './machine-materials.ts';
import { fill } from '../kinetic/i18n/define.ts';
import { catapultCopy } from '../kinetic/catapult-copy.ts';

const en = catapultCopy('en');

/** Stop angle in whole degrees above level, for text. */
export const catapultAngle = (spec: PartSpec) => Math.round((-(spec.pivotTravel?.min ?? 0) * 180) / Math.PI);

// Spring catapults: a pivoted arm held level until a HIGH release signal.
// A wound torsion spring then drives the free end upward, torque and speed
// capped, until the arm strikes its stop and throws whatever rests on it.
function catapult(
  kind: 'springCatapult' | 'longCatapult',
  w: number,
  color: string,
  torque: number,
  speed: number,
  min: number,
): PartSpec {
  const spec: PartSpec = {
    ...payload(en[kind], w, 14, color),
    category: 'Structure',
    pivot: true,
    pivotOffset: -(w / 2 - 10),
    pivotTravel: { min, max: 0 },
    releaseLatch: true,
    catapult: { torque, speed },
    signal: 'actuator',
  };
  return { ...spec, detail: fill(en.detail, { torque, speed, angle: catapultAngle(spec) }) };
}

export const CATAPULTS = {
  springCatapult: catapult('springCatapult', 120, '#d7a86e', 60, 9, -1.1),
  longCatapult: catapult('longCatapult', 180, '#c49a74', 160, 6, -0.8),
} as const satisfies Record<string, PartSpec>;
