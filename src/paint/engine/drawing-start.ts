import { strokePressure } from './stroke-pressure.js';
import { strokeRegion } from './dirty-region.js';
import { isRetouchKind } from './retouch-stroke.js';
import type { Gesture, Input, Point, Axis, Settings, Ports } from './drawing-start-types.js';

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
    strength: settings.strength ?? 0.5,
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
  } else {
    if (kind === 'healing') {
      const source = ports.captureHealing?.();
      if (!source) throw new Error('Choose a healing source before drawing.');
      g.offset = { x: source.x - p.x, y: source.y - p.y };
    }
    if (!ports.isShape(kind)) {
      const changed = ports.freehandStroke(p, p, g);
      if (isRetouchKind(kind)) {
        g.commitRegion = changed ?? undefined;
        return;
      }
    }
  }
  g.commitRegion = strokeRegion(p, p, g.width, ports.width, ports.height);
  ports.composite(g.before, kind === 'eraser', g.opacity, g.commitRegion);
}
