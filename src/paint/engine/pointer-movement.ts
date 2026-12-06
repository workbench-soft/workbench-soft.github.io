import { offsetPoint } from './axis-hover.js';
import { strokePressure } from './stroke-pressure.js';
import type {
  MovementInput as Input,
  MovementGesture as Gesture,
  MovementPorts as Ports,
} from './pointer-movement-types.js';

export function routePointerMovement<G extends Gesture>(g: G | null, e: Input, deferPreview: boolean, ports: Ports<G>) {
  if (!g || g.pointerId !== e.pointerId) return;
  const previousEvent = g.lastEvent;
  const pressure = strokePressure(g.kind, e, g.pressure);
  g.lastEvent = { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId };
  const wasConstrained = g.constrained;
  g.constrained = e.shiftKey;
  if (g.kind === 'pan') {
    const raw = { x: e.clientX, y: e.clientY };
    if (wasConstrained && !e.shiftKey && previousEvent) {
      g.x = previousEvent.clientX;
      g.y = previousEvent.clientY;
    }
    const p = ports.direction(g, raw, Boolean(e.shiftKey), g.last!);
    ports.pan(p.x - g.x!, p.y - g.y!);
    g.x = p.x;
    g.y = p.y;
    g.last = p;
    return;
  }
  let p = offsetPoint(ports.point(e), g.pointerOffset);
  if (g.kind === 'inpaintBrush') {
    ports.maskStroke(g, ports.direction(g, p, Boolean(e.shiftKey), g.last!));
    if (!deferPreview) ports.paint(g);
    return;
  }
  if (g.kind === 'inpaintMaskTransform') {
    ports.maskTransform(g, p, e);
    ports.overlay();
    return;
  }
  if (g.kind === 'transform') {
    if (g.handle! < 0 && !g.rotate) p = ports.direction(g, p, Boolean(e.shiftKey), g.start!);
    ports.transform(g, p, Boolean(e.shiftKey), e.altKey);
    if (g.handle! >= 0 && e.shiftKey) {
      const b = g.original!;
      const next = g.bounds!;
      if (!('x' in b)) throw new Error('A transform requires rectangular source bounds.');
      p = {
        x: g.start!.x + next.x - b.x + (g.handle! % 2 ? next.w - b.w : 0),
        y: g.start!.y + next.y - b.y + (g.handle! >= 2 ? next.h - b.h : 0),
      };
    }
    g.last = p;
    ports.refreshIndicators();
    return;
  }
  if (g.kind === 'resize') {
    ports.resize(g, p, e);
    if (e.shiftKey) {
      const b = g.bounds!;
      const next = g.target!;
      p = {
        x: g.start!.x + next.x - b.x + (g.corner!.endsWith('e') ? next.w - b.w : 0),
        y: g.start!.y + next.y - b.y + (g.corner!.startsWith('s') ? next.h - b.h : 0),
      };
    }
    g.last = p;
    ports.refreshIndicators();
    return;
  }
  ports.draw(g, p, e, previousEvent, pressure, deferPreview);
}
