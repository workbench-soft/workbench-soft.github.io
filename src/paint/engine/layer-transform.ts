import type { DirtyRegion } from './dirty-region.js';

type Point = { x: number; y: number };
type Layer = { id: number; canvas: HTMLCanvasElement; visible: boolean; locked: boolean; opacity: number };
type TextTransform = Point & { sx: number; sy: number; matrix?: readonly number[] | null };

export function layerAtPoint<T extends Layer>(layers: readonly T[], x: number, y: number) {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || y < 0) return null;
  for (let i = layers.length - 1; i >= 0; i--) {
    const item = layers[i]!;
    const canvas = item.canvas;
    if (!item.visible || item.opacity <= 0 || x >= canvas.width || y >= canvas.height) continue;
    const alpha = canvas.getContext('2d')!.getImageData(x, y, 1, 1).data[3];
    if (alpha > 0) return item;
  }
  return null;
}

export function rotationDelta(bounds: DirtyRegion, start: Point, end: Point, snap: boolean) {
  const cx = bounds.x + bounds.w / 2;
  const cy = bounds.y + bounds.h / 2;
  const delta = Math.atan2(end.y - cy, end.x - cx) - Math.atan2(start.y - cy, start.x - cx);
  const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
  return snap ? Math.round(angle / (Math.PI / 12)) * (Math.PI / 12) : angle;
}

export function transformText<T extends TextTransform>(
  text: T,
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
) {
  const [m0, m1, m2, m3] = text.matrix || [text.sx, 0, 0, text.sy];
  return {
    ...text,
    x: a * text.x + c * text.y + e,
    y: b * text.x + d * text.y + f,
    matrix: [a * m0! + c * m1!, b * m0! + d * m1!, a * m2! + c * m3!, b * m2! + d * m3!],
  };
}

export function moveLayerBounds(bounds: DirtyRegion, dx: number, dy: number, width: number, height: number) {
  // Permit fully off-canvas positioning while bounding coordinates for safe recovery.
  const x = Math.max(-width - bounds.w, Math.min(width * 2, bounds.x + Math.round(dx)));
  const y = Math.max(-height - bounds.h, Math.min(height * 2, bounds.y + Math.round(dy)));
  return { ...bounds, x, y };
}

export function pickMoveLayer<T extends Layer>(
  layers: readonly T[],
  activeId: number,
  bounds: DirtyRegion | null | undefined,
  x: number,
  y: number,
  autoSelect = true,
  forcePick = false,
) {
  const active = layers.find((item) => item.id === activeId);
  if (!autoSelect && !forcePick) return active?.visible ? active : null;
  const hit = layerAtPoint(layers, x, y);
  if (forcePick || !active?.visible || active.locked || !bounds) return hit;
  const inside = x >= bounds.x && x < bounds.x + bounds.w && y >= bounds.y && y < bounds.y + bounds.h;
  // Transparent gaps within an existing transform frame belong to that selection,
  // unless a visible layer above it was explicitly hit.
  if (inside && (!hit || layers.indexOf(hit) <= layers.indexOf(active))) return active;
  return hit;
}
