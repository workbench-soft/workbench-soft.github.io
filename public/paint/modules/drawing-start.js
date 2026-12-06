// Generated from src/paint/engine/drawing-start.ts. Do not edit directly.
import { strokePressure } from './stroke-pressure.js';
import { strokeRegion } from './dirty-region.js';
export function beginDrawingGesture(kind, p, e, axis, mode, settings, ports) {
  const g = {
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
