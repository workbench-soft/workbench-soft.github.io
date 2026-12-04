import { strokePressure } from './stroke-pressure.js';
import { strokeRegion } from './dirty-region.js';
import type { DirtyRegion } from './dirty-region.js';

type Point = { x: number; y: number };
type Axis = { origin: Point; angle: number | null };
type Input = { pointerId: number; pointerType: string; pressure: number; type?: string };
type Settings = {
  size: number;
  color: string;
  opacity: number;
  feather: number;
  filled: boolean;
};
type Gesture<C, S, K extends string = string> = {
  kind: K;
  pressure: number;
  axis: Axis | null;
  start: Point;
  last: Point;
  points: Point[];
  mode: string;
  width: number;
  color: string;
  opacity: number;
  feather: number;
  filled: boolean;
  pointerId: number;
  documentBefore?: S;
  before?: C;
  offset?: Point;
  commitRegion?: DirtyRegion;
};
type Ports<C, S, K extends string = string> = {
  width: number;
  height: number;
  isSelection(kind: string): boolean;
  isShape(kind: string): boolean;
  setGesture(gesture: Gesture<C, S, K>): void;
  capture(pointerId: number): void;
  refreshSelection(): void;
  prepareEdit(): S;
  sourceCanvas(state: S): C;
  clearText(): void;
  clearLayer(): void;
  captureClone(): Point;
  refreshClone(): void;
  cloneDab(point: Point, gesture: Gesture<C, S, K>): void;
  freehandStroke(start: Point, end: Point, gesture: Gesture<C, S, K>): void;
  composite(source: C, erase: boolean, opacity: number, region: DirtyRegion): void;
};

export function beginDrawingGesture<C, S, K extends string = string>(
  kind: K,
  p: Point,
  e: Input,
  axis: Axis | null,
  mode: string,
  settings: Settings,
  ports: Ports<C, S, K>,
) {
  const g: Gesture<C, S, K> = {
    kind,
    pressure: strokePressure(kind, e),
    axis,
    start: p,
    last: p,
    points: [p],
    mode,
    width: kind === 'pencil' ? Math.min(3, settings.size) : settings.size,
    color: settings.color,
    opacity: settings.opacity,
    feather: settings.feather,
    filled: settings.filled,
    pointerId: e.pointerId,
  };
  ports.setGesture(g);
  ports.capture(e.pointerId);
  if (ports.isSelection(kind)) {
    ports.refreshSelection();
    return;
  }
  g.documentBefore = ports.prepareEdit();
  ports.clearText();
  g.before = ports.sourceCanvas(g.documentBefore);
  ports.clearLayer();
  if (kind === 'clone') {
    const source = ports.captureClone();
    g.offset = { x: source.x - p.x, y: source.y - p.y };
    ports.refreshClone();
    ports.cloneDab(p, g);
  } else if (!ports.isShape(kind)) ports.freehandStroke(p, p, g);
  g.commitRegion = strokeRegion(p, p, g.width, ports.width, ports.height);
  ports.composite(g.before, kind === 'eraser', g.opacity, g.commitRegion);
}
