import type { Point } from './axis-hover.js';
import type { DirtyRegion } from './dirty-region.js';

type Position = { clientX: number; clientY: number; pointerId: number };
export type MovementInput = Position & {
  pointerType?: string;
  pressure?: number;
  type?: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey?: boolean;
};
export type MovementGesture = {
  kind: string;
  pointerId?: number;
  lastEvent?: Position;
  pressure?: number;
  constrained?: boolean;
  pointerOffset?: Point;
  start?: Point;
  last?: Point;
  x?: number;
  y?: number;
  handle?: number;
  rotate?: boolean;
  original?: DirtyRegion | HTMLCanvasElement;
  bounds?: DirtyRegion | null;
  target?: DirtyRegion;
  corner?: string;
};
export type MovementPorts<G> = {
  point(event: MovementInput): Point;
  direction(gesture: G, point: Point, held: boolean, origin: Point): Point;
  pan(dx: number, dy: number): void;
  maskStroke(gesture: G, point: Point): void;
  maskTransform(gesture: G, point: Point, event: MovementInput): void;
  overlay(): void;
  transform(gesture: G, point: Point, preserve: boolean, bypass?: boolean): void;
  resize(gesture: G, point: Point, event: MovementInput): void;
  paint(gesture: G): void;
  refreshIndicators(): void;
  draw(
    gesture: G,
    point: Point,
    event: MovementInput,
    previous: Position | undefined,
    pressure: number,
    defer: boolean,
  ): void;
};
