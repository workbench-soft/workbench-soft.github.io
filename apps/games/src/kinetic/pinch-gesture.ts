import { manualZoomScale } from './viewport-fit.ts';

export type PointerPoint = { x: number; y: number };
export type CameraView = { scale: number; ox: number; oy: number };
type Pair = { centre: PointerPoint; distance: number };

export function pointerPair(points: Iterable<PointerPoint>): Pair | undefined {
  const [a, b] = points;
  if (!a || !b) return;
  return { centre: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.hypot(a.x - b.x, a.y - b.y) };
}

export function pinchView(start: Pair, next: Pair, view: CameraView): CameraView {
  const ratio = start.distance >= 8 ? next.distance / start.distance : 1;
  const scale = manualZoomScale(view.scale, ratio);
  return {
    scale,
    ox: next.centre.x - ((start.centre.x - view.ox) / view.scale) * scale,
    oy: next.centre.y - ((start.centre.y - view.oy) / view.scale) * scale,
  };
}

// A consumed gesture stays consumed until every finger is lifted. The last
// finger must never turn into a new placement, link, or part drag.
export class TouchGesture {
  readonly points = new Map<number, PointerPoint>();
  consumed = false;
  tap?: { point: PointerPoint; mode: string };
  anchor?: { pair: Pair; view: CameraView };

  add(id: number, point: PointerPoint, view: CameraView) {
    if (this.points.size >= 16) return false;
    this.points.set(id, point);
    const pair = pointerPair(this.points.values());
    if (pair) {
      this.consumed = true;
      this.tap = undefined;
      this.anchor = { pair, view: { scale: view.scale, ox: view.ox, oy: view.oy } };
    }
    return true;
  }

  move(id: number, point: PointerPoint) {
    if (!this.points.has(id)) return;
    this.points.set(id, point);
    if (this.tap && Math.hypot(point.x - this.tap.point.x, point.y - this.tap.point.y) > 12) this.tap = undefined;
    const pair = pointerPair(this.points.values());
    return pair && this.anchor ? pinchView(this.anchor.pair, pair, this.anchor.view) : undefined;
  }

  end(id: number, view?: CameraView) {
    this.points.delete(id);
    const pair = pointerPair(this.points.values());
    this.anchor = pair && view ? { pair, view: { scale: view.scale, ox: view.ox, oy: view.oy } } : undefined;
    if (!this.points.size) this.clear();
  }

  clear() {
    this.points.clear();
    this.consumed = false;
    this.tap = undefined;
    this.anchor = undefined;
  }
}
