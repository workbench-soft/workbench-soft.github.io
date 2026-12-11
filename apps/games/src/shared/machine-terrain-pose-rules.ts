import { MAX_PART_ANGLE, PARTS, WORLD } from './machine.ts';
import type { Pose, Size, TunnelPreset } from './machine-terrain-types.ts';
import { TUNNEL_PATH_LIMIT } from './machine-terrain-types.ts';
import { isQuat, SPATIAL_DEPTH } from './machine-space.ts';

export const ID = /^[a-zA-Z0-9-]{1,48}$/;
export const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
export const span = (n: unknown) => finite(n) && n > 0 && n <= WORLD;
export const kinds = (list: unknown, empty = false) =>
  Array.isArray(list) &&
  (empty || list.length > 0) &&
  list.every((k) => typeof k === 'string' && Object.hasOwn(PARTS, k));

export function poseIssue(p: Pose, spatial: boolean): string | undefined {
  if (!finite(p.x) || !finite(p.y) || Math.abs(p.x) > WORLD || Math.abs(p.y) > WORLD) return 'invalid terrain position';
  if (p.a !== undefined && (!finite(p.a) || Math.abs(p.a) > MAX_PART_ANGLE)) return 'invalid terrain angle';
  if (!spatial && (p.z !== undefined || p.q !== undefined)) return 'depth in a planar level';
  if (p.z !== undefined && (!finite(p.z) || Math.abs(p.z) > SPATIAL_DEPTH)) return 'invalid terrain depth';
  if (p.q !== undefined && !isQuat(p.q)) return 'invalid terrain rotation';
  return undefined;
}

export function sizeIssue(size: Size, spatial: boolean) {
  if (!size || !span(size.w) || !span(size.h)) return 'invalid terrain size';
  if (size.d !== undefined && (!spatial || !span(size.d))) return 'invalid terrain depth size';
  return undefined;
}

export function tunnelIssue(t: TunnelPreset, spatial: boolean) {
  if (!Array.isArray(t.path) || t.path.length < 2 || t.path.length > TUNNEL_PATH_LIMIT) return 'invalid tunnel path';
  for (const p of t.path) if (poseIssue(p, spatial)) return 'invalid tunnel path';
  let length = 0;
  for (let i = 1; i < t.path.length; i++) {
    const [p, q] = [t.path[i - 1], t.path[i]];
    // A spatial run may go straight into depth, so its length counts z too.
    const step = Math.hypot(q.x - p.x, q.y - p.y, (q.z ?? 0) - (p.z ?? 0));
    if (step < 1) return 'tunnel segment too short';
    length += step;
  }
  if (!span(t.inner?.w) || !span(t.inner?.h) || !span(t.wall)) return 'invalid tunnel size';
  if (t.open !== undefined && t.open !== 'top' && t.open !== 'none') return 'invalid tunnel opening';
  for (const n of t.niches ?? []) {
    if (!finite(n.at) || n.at < 0 || n.at > length || !span(n.depth) || !kinds(n.accepts)) return 'invalid niche';
    if (!['left', 'right'].includes(n.side) && !(spatial && ['top', 'bottom'].includes(n.side)))
      return 'invalid niche side';
    if ((n.width !== undefined && !span(n.width)) || (n.a !== undefined && !finite(n.a))) return 'invalid niche';
  }
  return undefined;
}
