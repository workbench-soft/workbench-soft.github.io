import type { DirtyRegion } from './dirty-region.js';

export type AffineMatrix = [number, number, number, number, number, number];
type Source<C extends object> = { canvas: C; bounds: DirtyRegion; matrix: AffineMatrix };

const identity: AffineMatrix = [1, 0, 0, 1, 0, 0];

export function composeAffine(next: AffineMatrix, previous: AffineMatrix): AffineMatrix {
  const [a, b, c, d, e, f] = next;
  const [g, h, i, j, k, l] = previous;
  return [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
}

export function transformedBounds(bounds: DirtyRegion, matrix: AffineMatrix) {
  const [a, b, c, d, e, f] = matrix;
  const corners = [
    [bounds.x, bounds.y],
    [bounds.x + bounds.w, bounds.y],
    [bounds.x, bounds.y + bounds.h],
    [bounds.x + bounds.w, bounds.y + bounds.h],
  ].map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]);
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

// Each committed canvas is copy-on-write. A weak key retains its first
// raster source only while that version is reachable by the document/history.
export function createRasterTransformCache<C extends object = HTMLCanvasElement>() {
  const sources = new WeakMap<C, Source<C>>();
  return {
    get(canvas: C, bounds: DirtyRegion) {
      return sources.get(canvas) ?? { canvas, bounds, matrix: identity };
    },
    remember(canvas: C, source: Source<C>, delta: AffineMatrix) {
      const record = { ...source, matrix: composeAffine(delta, source.matrix) };
      sources.set(canvas, record);
      return record;
    },
    record(canvas: C) {
      return sources.get(canvas);
    },
    bounds(canvas: C) {
      const source = sources.get(canvas);
      return source ? transformedBounds(source.bounds, source.matrix) : null;
    },
    restore(canvas: C, source: Source<C>) {
      sources.set(canvas, source);
    },
    retained(canvas: C) {
      return sources.get(canvas)?.canvas;
    },
  };
}
