import type { CurvePoint } from '../engine/color-correction-advanced-types';

export function insertCurvePoint(points: readonly CurvePoint[]) {
  if (points.length >= 32) return points.slice();
  let index = 1;
  for (let i = 2; i < points.length; i++) {
    if (points[i].x - points[i - 1].x > points[index].x - points[index - 1].x) index = i;
  }
  const a = points[index - 1],
    b = points[index];
  const x = (a.x + b.x) / 2;
  if (x <= a.x || x >= b.x) return points.slice();
  const next = points.slice();
  next.splice(index, 0, { x, y: (a.y + b.y) / 2 });
  return next;
}

export function editCurvePoint(points: readonly CurvePoint[], index: number, key: keyof CurvePoint, value: number) {
  if (!Number.isFinite(value) || value < 0 || value > 1 || !points[index]) return points.slice();
  if (
    key === 'x' &&
    (index === 0 || index === points.length - 1 || value <= points[index - 1].x || value >= points[index + 1].x)
  )
    return points.slice();
  return points.map((point, i) => (i === index ? { ...point, [key]: value } : point));
}
