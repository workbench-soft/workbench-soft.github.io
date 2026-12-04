import { selectionPath } from './drawing-paths.js';
import type { DirtyRegion } from './dirty-region.js';

type Point = { x: number; y: number };
type Gesture<B> = {
  kind: string;
  before?: B;
  opacity: number;
  start: Point;
  last: Point;
  from?: Point;
  points: Point[];
  dirtyRegion?: DirtyRegion | null;
};
type Ports<B, G extends Gesture<B>> = {
  zoom: number;
  overlay: CanvasRenderingContext2D;
  previewMask(gesture: G): void;
  renderOverlay(): void;
  isSelection(kind: string): boolean;
  isShape(kind: string): boolean;
  composite(before: B | undefined, erase: boolean, opacity: number, region?: DirtyRegion): void;
  refreshIndicators(): void;
};

export function renderGesturePreview<B, G extends Gesture<B>>(g: G, ports: Ports<B, G>) {
  if (g.kind === 'inpaintBrush') {
    ports.previewMask(g);
    ports.renderOverlay();
    return;
  }
  renderDrawingPreview(g, ports);
}

export function renderDrawingPreview<B, G extends Gesture<B>>(g: G, ports: Omit<Ports<B, G>, 'previewMask'>) {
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
