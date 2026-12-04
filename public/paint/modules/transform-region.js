// Generated from src/paint/engine/transform-region.ts. Do not edit directly.
import { unionRegion } from './dirty-region.js';
import { composeAffine } from './raster-transform-source.js';

export function translationRegion(source, previous, next, width, height) {
  if (!source || !isTranslation(next) || (previous && !isTranslation(previous))) return null;
  const position = (matrix) => {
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

function isTranslation(matrix) {
  return matrix[0] === 1 && matrix[1] === 0 && matrix[2] === 0 && matrix[3] === 1;
}

export function planRasterTransform(source, previous, next, width, height) {
  const prior = source.matrix;
  const footprint = {
    ...source.bounds,
    x: source.bounds.x + prior[4],
    y: source.bounds.y + prior[5],
  };
  const region = isTranslation(prior) ? translationRegion(footprint, previous, next, width, height) : null;
  return { region, matrix: composeAffine(next, prior) };
}
