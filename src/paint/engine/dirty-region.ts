export type DirtyRegion = { x: number; y: number; w: number; h: number };
type Point = { x: number; y: number };

export function strokeRegion(a: Point, b: Point, width: number, w: number, h: number): DirtyRegion {
  const pad = Math.ceil(width / 2) + 3;
  const x = Math.max(0, Math.min(w, Math.floor(Math.min(a.x, b.x)) - pad));
  const y = Math.max(0, Math.min(h, Math.floor(Math.min(a.y, b.y)) - pad));
  const right = Math.max(x, Math.min(w, Math.ceil(Math.max(a.x, b.x)) + pad));
  const bottom = Math.max(y, Math.min(h, Math.ceil(Math.max(a.y, b.y)) + pad));
  return { x, y, w: right - x, h: bottom - y };
}
export function unionRegion(a: DirtyRegion | null | undefined, b: DirtyRegion): DirtyRegion {
  if (!a) return b;
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}
