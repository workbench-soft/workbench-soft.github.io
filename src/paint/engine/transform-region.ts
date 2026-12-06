import { unionRegion, type DirtyRegion } from './dirty-region.js';
import { composeAffine, type AffineMatrix } from './raster-transform-source.js';

type Matrix = readonly number[];

// The layer and the display canvas share document coordinates. Include both
// the old and new footprint, plus a small guard for fractional interpolation.
export function translationRegion(
  source: DirtyRegion | null | undefined,
  previous: Matrix | null | undefined,
  next: Matrix,
  width: number,
  height: number,
): DirtyRegion | null {
  if (!source || !isTranslation(next) || (previous && !isTranslation(previous))) return null;
  const position = (matrix: Matrix | null | undefined) => {
    const dx = matrix?.[4] ?? 0;
    const dy = matrix?.[5] ?? 0;
    return { ...source, x: source.x + dx, y: source.y + dy };
  };
  const union = unionRegion(position(previous), position(next));
  const x = Math.max(0, Math.floor(union.x) - 2);
  const y = Math.max(0, Math.floor(union.y) - 2);
  const right = Math.min(width, Math.ceil(union.x + union.w) + 2);
  const bottom = Math.min(height, Math.ceil(union.y + union.h) + 2);
  const w = right - x;
  const h = bottom - y;
  if (w <= 0 || h <= 0 || w * h >= width * height) return null;
  return { x, y, w, h };
}

function isTranslation(matrix: Matrix) {
  return matrix[0] === 1 && matrix[1] === 0 && matrix[2] === 0 && matrix[3] === 1;
}

export function planRasterTransform(
  source: { bounds: DirtyRegion; matrix: AffineMatrix },
  previous: AffineMatrix | null | undefined,
  next: AffineMatrix,
  width: number,
  height: number,
) {
  const prior = source.matrix;
  const footprint = {
    ...source.bounds,
    x: source.bounds.x + prior[4],
    y: source.bounds.y + prior[5],
  };
  const region = isTranslation(prior) ? translationRegion(footprint, previous, next, width, height) : null;
  return { region, matrix: composeAffine(next, prior) };
}
