import type { Bounds } from './types.js';

export type SnapHit = { index: number; target: number; delta: number; gap?: number };
export type SnapGuides = { x?: SnapHit; y?: SnapHit };
export type SnapTargets = { x: number[]; y: number[]; objects: Bounds[] };
export type TransformSnapping = {
  snapTargets?: SnapTargets;
  previousSnap?: SnapGuides;
  snapGuides?: SnapGuides | null;
};
