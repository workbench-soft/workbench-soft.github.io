import { LIMIT, WORLD, type Part } from '../shared/machine.ts';
import { validSpacing } from '../shared/machine-transmission-rules.ts';
import { snapPoint, type GridStep } from './grid-snap.ts';
import { meshPosition } from './mechanical-snap-geometry.ts';

export type MechanicalSnap = {
  x: number;
  y: number;
  target?: string;
  type?: 'gear' | 'rack' | 'endpoint';
  point?: { x: number; y: number };
};

const validPose = (part: Pick<Part, 'x' | 'y' | 'a'>) =>
  Number.isFinite(part.x) &&
  Number.isFinite(part.y) &&
  Number.isFinite(part.a) &&
  Math.abs(part.x) <= WORLD &&
  Math.abs(part.y) <= WORLD;

export function snapMechanical(part: Part, parts: readonly Part[], step: GridStep, scale = 1): MechanicalSnap {
  const fallback = snapPoint(
    {
      x: Number.isFinite(part.x) ? part.x : 0,
      y: Number.isFinite(part.y) ? part.y : 0,
    },
    step,
  );
  if (!validPose(part)) return fallback;
  const zoom = Number.isFinite(scale) && scale > 0 ? Math.max(0.15, Math.min(3, scale)) : 1;
  const reach = Math.min(32, 12 / zoom);
  let nearest = reach;
  let result: MechanicalSnap = fallback;
  for (const anchor of parts.slice(0, LIMIT)) {
    if (anchor.id === part.id || !validPose(anchor)) continue;
    const candidate = meshPosition(part, anchor);
    if (!candidate) continue;
    const snapped = { ...part, ...candidate };
    if (!validPose(snapped) || !validSpacing(snapped, anchor)) continue;
    const distance = Math.hypot(candidate.x - part.x, candidate.y - part.y);
    if (distance > reach) continue;
    if (
      distance > nearest + 1e-9 ||
      (Math.abs(distance - nearest) <= 1e-9 && result.target && anchor.id >= result.target)
    )
      continue;
    nearest = distance;
    result = { ...candidate, target: anchor.id };
  }
  return result;
}
