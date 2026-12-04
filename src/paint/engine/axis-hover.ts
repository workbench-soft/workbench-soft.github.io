export type Point = { x: number; y: number };
export type AxisLock = { axis?: { origin: Point; angle: number | null } | null };
type Project<G extends AxisLock> = (lock: G, raw: Point, held: boolean, origin: Point) => Point;

/**
 * Project a hover point along the existing drawing axis, stopping at image edges.
 * The supplied projector is shared with active drawing gestures.
 */
export function projectHoverPoint<G extends AxisLock>(
  lock: G,
  raw: Point | null,
  width: number,
  height: number,
  project: Project<G>,
) {
  if (!raw || raw.x < 0 || raw.y < 0 || raw.x >= width || raw.y >= height) {
    lock.axis = null;
    return null;
  }
  const projected = project(lock, raw, true, raw);
  if (!lock.axis) return projected;
  const origin = lock.axis.origin;
  const dx = projected.x - origin.x;
  const dy = projected.y - origin.y;
  const edge = (start: number, delta: number, limit: number) =>
    delta > 0 ? (limit - 0.000001 - start) / delta : delta < 0 ? -start / delta : Infinity;
  const t = Math.max(0, Math.min(1, edge(origin.x, dx, width), edge(origin.y, dy, height)));
  return { x: origin.x + dx * t, y: origin.y + dy * t };
}

export function pointerOffset(logical: Point, raw: Point) {
  return { x: logical.x - raw.x, y: logical.y - raw.y };
}

export function offsetPoint(raw: Point, offset?: Point | null) {
  return offset ? { x: raw.x + offset.x, y: raw.y + offset.y } : raw;
}

export function hasPointerOffset(offset?: Point | null) {
  return Boolean(offset && (Math.abs(offset.x) > 0.000001 || Math.abs(offset.y) > 0.000001));
}
