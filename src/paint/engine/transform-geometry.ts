import { moveLayerBounds, rotationDelta } from './layer-transform.js';
import type { DirtyRegion } from './dirty-region.js';

type Point = { x: number; y: number };
type Gesture = { original: DirtyRegion; start: Point; rotate: boolean; handle: number };
type Matrix = [number, number, number, number, number, number];
type Transform = { bounds: DirtyRegion; matrix: Matrix; angle: number; changed: boolean };

// Pure geometry: Canvas rendering and history are intentionally kept outside this module.
export function transformGeometry(
  g: Gesture,
  p: Point,
  preserve: boolean,
  width: number,
  height: number,
  snap: (bounds: DirtyRegion) => DirtyRegion = (bounds) => bounds,
): Transform {
  const b = g.original;
  const dx = p.x - g.start.x;
  const dy = p.y - g.start.y;
  // Returning to the gesture origin must restore the exact original state,
  // even when a nearby guide would otherwise snap it to a different position.
  if (dx === 0 && dy === 0) return { bounds: { ...b }, matrix: [1, 0, 0, 1, 0, 0], angle: 0, changed: false };
  let bounds = { ...b };
  let angle = 0;
  let matrix: Matrix;
  if (g.rotate) {
    angle = rotationDelta(b, g.start, p, preserve);
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    matrix = [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy];
  } else {
    if (g.handle < 0) {
      bounds = moveLayerBounds(b, dx, dy, width, height);
    } else {
      bounds = resizeBounds(b, g.handle, dx, dy, preserve, width, height);
    }
    bounds = snap(bounds);
    const sx = bounds.w / b.w;
    const sy = bounds.h / b.h;
    matrix = [sx, 0, 0, sy, bounds.x - b.x * sx, bounds.y - b.y * sy];
  }
  const changed = g.rotate
    ? Math.abs(angle) > 0.0001
    : bounds.x !== b.x || bounds.y !== b.y || bounds.w !== b.w || bounds.h !== b.h;
  return { bounds, matrix, angle, changed };
}

function resizeBounds(
  b: DirtyRegion,
  handle: number,
  dx: number,
  dy: number,
  preserve: boolean,
  width: number,
  height: number,
) {
  const maxWidth = Math.max(width, b.w);
  const maxHeight = Math.max(height, b.h);
  const next = { ...b };
  const left = handle % 2 === 0;
  const top = handle < 2;
  next.w = Math.max(1, b.w + (left ? -dx : dx));
  next.h = Math.max(1, b.h + (top ? -dy : dy));
  if (preserve) {
    const scale = Math.abs(next.w / b.w - 1) > Math.abs(next.h / b.h - 1) ? next.w / b.w : next.h / b.h;
    const safe = Math.min(scale, maxWidth / b.w, maxHeight / b.h);
    next.w = b.w * safe;
    next.h = b.h * safe;
  }
  next.w = Math.min(maxWidth, next.w);
  next.h = Math.min(maxHeight, next.h);
  if (left) next.x = b.x + b.w - next.w;
  if (top) next.y = b.y + b.h - next.h;
  // Preserve the opposite corner, even outside the document. The raster source
  // retains the hidden pixels; the display canvas clips only the preview.
  return next;
}
