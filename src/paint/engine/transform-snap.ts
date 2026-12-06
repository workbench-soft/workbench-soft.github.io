type Bounds = { x: number; y: number; w: number; h: number };
type Hit = { index: number; target: number; delta: number; gap?: number };
type Guides = { x?: Hit; y?: Hit };
type Gesture<T> = { handle: number; snapTargets?: T; previousSnap?: Guides; snapGuides?: Guides | null };

export function resolveTransformSnap<T>(
  g: Gesture<T>,
  next: Bounds,
  enabled: boolean,
  bypass: boolean,
  width: number,
  height: number,
  zoom: number,
  getTargets: () => T,
  snap: (
    bounds: Bounds,
    targets: T,
    zoom: number,
    handle: number,
    previous?: Guides,
  ) => { bounds: Bounds; guides: Guides },
): Bounds {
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
