import { payload, type PartSpec } from './machine-materials.ts';

// Spring catapults: a pivoted arm held level until a HIGH release signal.
// A wound torsion spring then drives the free end upward, torque and speed
// capped, until the arm strikes its stop and throws whatever rests on it.
function catapult(name: string, w: number, color: string, torque: number, speed: number, min: number): PartSpec {
  return {
    ...payload(name, w, 14, color),
    category: 'Structure',
    pivot: true,
    pivotOffset: -(w / 2 - 10),
    pivotTravel: { min, max: 0 },
    releaseLatch: true,
    catapult: { torque, speed },
    signal: 'actuator',
    detail: `Held level until a HIGH release signal. The spring then swings the free end up with up to ${torque} N m at up to ${speed} rad/s, until the stop at ${Math.round((-min * 180) / Math.PI)}°. Rearms on Reset.`,
  };
}

export const CATAPULTS = {
  springCatapult: catapult('Spring catapult', 120, '#d7a86e', 60, 9, -1.1),
  longCatapult: catapult('Long-arm spring catapult', 180, '#c49a74', 160, 6, -0.8),
} as const satisfies Record<string, PartSpec>;
