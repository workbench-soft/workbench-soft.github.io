import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import type { DetailLevel } from './gpu-model-geometry.ts';

/** A part narrower than this many CSS pixels on screen draws its cheap far silhouette. */
export const FAR_PIXELS = 28;
/** Belt surface speed in px per second for a belt value of 1. */
export const BELT_PIXELS_PER_SECOND = 10;

export function detailLevel(kind: Kind, scale: number, span = Math.max(PARTS[kind].w, PARTS[kind].h)): DetailLevel {
  return span * scale < FAR_PIXELS ? 'far' : 'near';
}

/** Local x shift of the conveyor slats, centred so they never leave the belt's rounded ends. */
export function beltShift(part: Kind | Pick<Part, 'kind' | 'size' | 'flip'>, playedMs: number) {
  const { w, belt } = shapedSpec(typeof part === 'string' ? { kind: part } : part);
  if (!belt) return 0;
  const spacing = w / 10;
  const travel = (playedMs / 1000) * BELT_PIXELS_PER_SECOND * belt;
  return ((((travel + spacing / 2) % spacing) + spacing) % spacing) - spacing / 2;
}

/** World position (3D, y up) of a point offset along the part's local x axis. */
export function alongPart(part: Part, offset: number): [number, number] {
  return [part.x + Math.cos(part.a) * offset, -(part.y + Math.sin(part.a) * offset)];
}

/** Running stride of the hamster, driven by the wheel angle: still when the wheel is still. */
export function hamsterStride(wheelAngle: number) {
  const phase = wheelAngle * 8;
  return { swing: Math.sin(phase) * 3, lift: Math.max(0, Math.cos(phase)) * 1.5 };
}
