import { strokeRegion, unionRegion } from './dirty-region.js';
import type { DirtyRegion } from './dirty-region.js';
import { isRetouchKind } from './retouch-stroke.js';

type Point = { x: number; y: number };
type Event = { clientX: number; clientY: number; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean };
type Gesture = {
  kind: string;
  start: Point;
  last: Point;
  from?: Point;
  pressure?: number;
  width: number;
  points: Point[];
  dirtyRegion?: DirtyRegion | null;
  commitRegion?: DirtyRegion | null;
};
type Ports<G> = {
  width: number;
  height: number;
  isShape(kind: string): boolean;
  isSelection(kind: string): boolean;
  direction(point: Point, held: boolean, origin: Point): Point;
  geometry(start: Point, end: Point, square: boolean, centered: boolean, box: boolean): { from: Point; to: Point };
  drawShape(gesture: G, point: Point): void;
  cloneLine(start: Point, end: Point, gesture: G): void;
  freehandStroke(start: Point, end: Point, gesture: G, pressure: number): DirtyRegion | null | undefined;
  paint(gesture: G): void;
  refreshIndicators(): void;
};

export function moveDrawingGesture<G extends Gesture>(
  g: G,
  p: Point,
  e: Event,
  previousEvent: Pick<Event, 'clientX' | 'clientY'> | undefined,
  pressure: number,
  deferPreview: boolean,
  ports: Ports<G>,
) {
  const box = ['rect', 'ellipse', 'rectSelect', 'ellipseSelect'].includes(g.kind);
  if (box || ports.isShape(g.kind)) {
    if (!box) p = ports.direction(p, e.shiftKey, g.start);
    const geometry = ports.geometry(g.start, p, box && e.shiftKey, e.ctrlKey || e.metaKey, box);
    g.from = geometry.from;
    p = geometry.to;
  } else {
    if (previousEvent?.clientX === e.clientX && previousEvent.clientY === e.clientY && pressure === (g.pressure ?? 1)) {
      if (!deferPreview) ports.refreshIndicators();
      return;
    }
    p = ports.direction(p, e.shiftKey, g.last);
  }
  if (ports.isSelection(g.kind)) {
    if (g.kind === 'lasso') g.points.push(p);
  } else if (ports.isShape(g.kind)) {
    ports.drawShape(g, p);
  } else if (g.kind === 'clone') {
    const region = strokeRegion(g.last, p, g.width, ports.width, ports.height);
    g.dirtyRegion = unionRegion(g.dirtyRegion, region);
    g.commitRegion = unionRegion(g.commitRegion, region);
    ports.cloneLine(g.last, p, g);
  } else {
    const changed = ports.freehandStroke(g.last, p, g, pressure);
    if (isRetouchKind(g.kind)) {
      if (changed) {
        g.dirtyRegion = unionRegion(g.dirtyRegion, changed);
        g.commitRegion = unionRegion(g.commitRegion, changed);
      }
    } else {
      const region = strokeRegion(g.last, p, g.width, ports.width, ports.height);
      g.dirtyRegion = unionRegion(g.dirtyRegion, region);
      g.commitRegion = unionRegion(g.commitRegion, region);
    }
  }
  g.last = p;
  if (!deferPreview) ports.paint(g);
}
