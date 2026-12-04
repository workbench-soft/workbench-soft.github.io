// Generated from src/paint/engine/gesture-preview.ts. Do not edit directly.
import { selectionPath } from './drawing-paths.js';
export function renderGesturePreview(g, ports) {
  if (g.kind === 'inpaintBrush') {
    ports.previewMask(g);
    ports.renderOverlay();
    return;
  }
  renderDrawingPreview(g, ports);
}
export function renderDrawingPreview(g, ports) {
  if (ports.isSelection(g.kind)) {
    ports.renderOverlay();
    const oc = ports.overlay;
    const zoom = ports.zoom;
    oc.save();
    try {
      oc.strokeStyle = '#fff';
      oc.lineWidth = 2 / zoom;
      selectionPath(oc, g.kind, g.from ?? g.start, g.last, g.points);
      oc.stroke();
      oc.strokeStyle = '#111';
      oc.lineWidth = 1 / zoom;
      oc.setLineDash([5 / zoom, 4 / zoom]);
      oc.stroke();
    } finally {
      oc.restore();
    }
  } else if (ports.isShape(g.kind)) ports.composite(g.before, g.kind === 'eraser', g.opacity);
  else if (g.dirtyRegion) {
    ports.composite(g.before, g.kind === 'eraser', g.opacity, g.dirtyRegion);
    g.dirtyRegion = null;
  }
  ports.refreshIndicators();
}
