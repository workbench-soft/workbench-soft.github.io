// Generated from src/paint/engine/gesture-modifiers.ts. Do not edit directly.
import { pointerOffset } from './axis-hover.js';

export function directionalPoint(g, p, held, origin, snapDirection) {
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
export function incrementalDrag(g) {
  return ['brush', 'pencil', 'eraser', 'clone', 'lasso', 'pan', 'inpaintBrush'].includes(g.kind);
}

export function initializeDragModifiers(g, e, point, refreshCloneIndicators) {
  if (!g || g.pointerId !== e.pointerId) return;
  g.lastEvent = { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId };
  g.last ??= g.kind === 'pan' ? { x: e.clientX, y: e.clientY } : g.start;
  g.constrained = e.shiftKey;
  if (e.shiftKey && incrementalDrag(g) && !g.axis) g.axis = { origin: g.last, angle: null };
  if (g.kind !== 'pan') g.pointerOffset = pointerOffset(g.start, point(e));
  refreshCloneIndicators();
}

export function refreshDragModifiers(g, e, point, refreshCloneIndicators, move) {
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
