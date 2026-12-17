// Generated from src/paint/engine/inpaint-mask.ts. Do not edit directly.
import { paintFeatheredSegment } from './brush-feather.js';
import { strokeRegion, unionRegion } from './dirty-region.js';
export function beginMaskGesture(mask, scratch, bounds, point, mode, corner, width) {
  const original = mask.ownerDocument.createElement('canvas');
  original.width = mask.width;
  original.height = mask.height;
  original.getContext('2d').drawImage(mask, 0, 0);
  scratch.getContext('2d').clearRect(0, 0, scratch.width, scratch.height);
  return {
    kind: corner || mode === 'move' ? 'inpaintMaskTransform' : 'inpaintBrush',
    original,
    bounds,
    corner,
    mode,
    width,
    start: point,
    last: point,
  };
}
export function strokeMask(g, scratch, point) {
  paintFeatheredSegment(scratch.getContext('2d'), g.last, point, g.width, '#ffffff', 0);
  g.dirtyRegion = unionRegion(g.dirtyRegion, strokeRegion(g.last, point, g.width, scratch.width, scratch.height));
  g.last = point;
}
export function previewMaskStroke(g, mask, scratch) {
  const region = g.dirtyRegion;
  if (!region || !region.w || !region.h) return;
  const { x, y, w, h } = region;
  const c = mask.getContext('2d');
  c.clearRect(x, y, w, h);
  c.drawImage(g.original, x, y, w, h, x, y, w, h);
  c.save();
  c.globalCompositeOperation = g.mode === 'subtract' ? 'destination-out' : 'source-over';
  c.drawImage(scratch, x, y, w, h, x, y, w, h);
  c.restore();
  g.dirtyRegion = null;
}
export function previewMaskTransform(g, mask, point, resizeGeometry, event) {
  const b = g.bounds;
  const delta = { x: point.x - g.start.x, y: point.y - g.start.y };
  const target = g.corner
    ? resizeGeometry(b, g.corner, delta, event.shiftKey, event.ctrlKey || event.metaKey)
    : {
        ...b,
        x: Math.max(0, Math.min(mask.width - b.w, b.x + delta.x)),
        y: Math.max(0, Math.min(mask.height - b.h, b.y + delta.y)),
      };
  const c = mask.getContext('2d');
  c.clearRect(0, 0, mask.width, mask.height);
  c.drawImage(g.original, b.x, b.y, b.w, b.h, target.x, target.y, target.w, target.h);
  g.target = target;
  g.last = point;
}
export function restoreMask(g, mask) {
  const c = mask.getContext('2d');
  c.clearRect(0, 0, mask.width, mask.height);
  c.drawImage(g.original, 0, 0);
}
export { featherMask } from './mask-feather.js';
