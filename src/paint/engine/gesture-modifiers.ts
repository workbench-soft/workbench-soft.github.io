import { pointerOffset } from './axis-hover.js';
import type { AxisLock, Point } from './axis-hover.js';

type PointerPosition = { clientX: number; clientY: number; pointerId: number };
type Modifiers = { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean };
type PointerInput = PointerPosition & Modifiers;
type KeyInput = Modifiers & { key: string; repeat: boolean };
type Gesture = AxisLock & {
  kind: string;
  pointerId: number;
  start: Point;
  last?: Point;
  lastEvent?: PointerPosition;
  constrained?: boolean;
  pointerOffset?: Point;
  x?: number;
  y?: number;
};
type PointReader = (event: PointerPosition) => Point;
type SnapDirection = (origin: Point, point: Point, angle?: number) => Point;

export function directionalPoint(
  g: AxisLock,
  p: Point,
  held: boolean,
  origin: Point,
  snapDirection: SnapDirection,
) {
  if (!held) {
    g.axis = null;
    return p;
  }
  if (!g.axis) g.axis = { origin, angle: null };
  const dx = p.x - g.axis.origin.x;
  const dy = p.y - g.axis.origin.y;
  if (g.axis.angle === null && Math.hypot(dx, dy) > 0.5)
    g.axis.angle = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI) / 4;
  return snapDirection(g.axis.origin, p, g.axis.angle ?? undefined);
}
export function incrementalDrag(g: { kind: string }) {
  return ['brush', 'pencil', 'eraser', 'clone', 'lasso', 'pan', 'inpaintBrush'].includes(g.kind);
}

export function initializeDragModifiers(
  g: Gesture | null,
  e: PointerInput,
  point: PointReader,
  refreshCloneIndicators: () => void,
) {
  if (!g || g.pointerId !== e.pointerId) return;
  g.lastEvent = { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId };
  g.last ??= g.kind === 'pan' ? { x: e.clientX, y: e.clientY } : g.start;
  g.constrained = e.shiftKey;
  if (e.shiftKey && incrementalDrag(g) && !g.axis) g.axis = { origin: g.last, angle: null };
  if (g.kind !== 'pan') g.pointerOffset = pointerOffset(g.start, point(e));
  refreshCloneIndicators();
}

export function refreshDragModifiers(
  g: Gesture | null,
  e: KeyInput,
  point: PointReader,
  refreshCloneIndicators: () => void,
  move: (event: PointerInput) => void,
) {
  if (!g?.lastEvent || !['Shift', 'Control', 'Meta'].includes(e.key) || e.repeat) return;
  if (incrementalDrag(g)) {
    if (!g.last || e.key !== 'Shift' || g.constrained === e.shiftKey) return;
    g.constrained = e.shiftKey;
    g.axis = e.shiftKey ? { origin: g.last, angle: null } : null;
    if (!e.shiftKey) {
      if (g.kind === 'pan') {
        g.x = g.lastEvent.clientX;
        g.y = g.lastEvent.clientY;
        g.last = { x: g.x, y: g.y };
      } else g.pointerOffset = pointerOffset(g.last, point(g.lastEvent));
    }
    refreshCloneIndicators();
    return;
  }
  move({ ...g.lastEvent, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey });
}
