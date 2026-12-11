import type { Level } from './machine-level-types.ts';

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const MAX_SETTLE_TICKS = 600;

// 3 to 8 finite points that turn the same way at every corner.
export function convexPoints(points: unknown): boolean {
  if (!Array.isArray(points) || points.length < 3 || points.length > 8) return false;
  if (!points.every((p) => Array.isArray(p) && p.length === 2 && p.every(finite))) return false;
  let sign = 0;
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % points.length];
    const [cx, cy] = points[(i + 2) % points.length];
    const cross = (bx - ax) * (cy - by) - (by - ay) * (cx - bx);
    if (Math.abs(cross) < 1e-9) return false;
    if (sign && Math.sign(cross) !== sign) return false;
    sign = Math.sign(cross);
  }
  return true;
}

export function hasIssue(level: Level): string | undefined {
  for (const flag of [level.buildOnlyInZones, level.mustUseAll])
    if (flag !== undefined && typeof flag !== 'boolean') return 'invalid terrain flag';
  return undefined;
}

export function holeIssue(level: Level): string | undefined {
  for (const goal of level.goals) {
    const hole = goal.radius !== undefined || goal.depth !== undefined || goal.settleTicks !== undefined;
    if (goal.kind !== 'hole') {
      if (hole) return 'hole fields on another goal';
      continue;
    }
    if (goal.radius !== undefined && (!finite(goal.radius) || goal.radius <= 0 || goal.radius > 400))
      return 'invalid hole radius';
    if (goal.depth !== undefined && (!finite(goal.depth) || goal.depth <= 0 || goal.depth > 400))
      return 'invalid hole depth';
    const ticks = goal.settleTicks;
    if (ticks !== undefined && (!Number.isInteger(ticks) || ticks < 1 || ticks > MAX_SETTLE_TICKS))
      return 'invalid hole settle ticks';
  }
  return undefined;
}

export function adjustableIssue(level: Level): string | undefined {
  if (level.adjustable === undefined) return undefined;
  if (!Array.isArray(level.adjustable) || level.adjustable.length > 16) return 'invalid adjustable list';
  const seen = new Set<string>();
  for (const item of level.adjustable) {
    const part = level.parts.find((p) => p.id === item.partId);
    if (!part || !part.id.startsWith('challenge-') || seen.has(item.partId)) return 'adjustable part must be locked';
    seen.add(item.partId);
    if (item.dof !== 'rotate' && item.dof !== 'slide') return 'invalid adjustable motion';
    if (!finite(item.min) || !finite(item.max) || item.min > item.max) return 'invalid adjustable range';
    if (item.dof === 'rotate' && (item.min < -Math.PI || item.max > Math.PI)) return 'invalid adjustable range';
    if (item.dof === 'slide' && (item.min < -400 || item.max > 400)) return 'invalid adjustable range';
    if (item.min > 0 || item.max < 0) return 'adjustable range must hold the start pose';
  }
  return undefined;
}
