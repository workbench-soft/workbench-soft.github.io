// Generated from src/paint/engine/drawing-movement.ts. Do not edit directly.
import { strokeRegion, unionRegion } from './dirty-region.js';
import { isRetouchKind } from './retouch-stroke.js';
export function moveDrawingGesture(g, p, e, previousEvent, pressure, deferPreview, ports) {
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
