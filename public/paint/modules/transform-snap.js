// Generated from src/paint/engine/transform-snap.ts. Do not edit directly.
export function resolveTransformSnap(g, next, enabled, bypass, width, height, zoom, getTargets, snap) {
  g.snapGuides = null;
  if (!enabled || bypass) {
    g.previousSnap = {};
    return next;
  }
  g.snapTargets ??= getTargets();
  const result = snap(next, g.snapTargets, zoom, g.handle, g.previousSnap);
  const b = result.bounds;
  const outside =
    g.handle < 0
      ? b.x + b.w < 1 || b.y + b.h < 1 || b.x > width - 1 || b.y > height - 1
      : b.x < 0 || b.y < 0 || b.x + b.w > width || b.y + b.h > height;
  if (outside) {
    g.previousSnap = {};
    return next;
  }
  g.previousSnap = g.snapGuides = result.guides;
  return b;
}
