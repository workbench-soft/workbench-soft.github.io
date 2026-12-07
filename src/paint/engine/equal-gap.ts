type Bounds = { x: number; y: number; w: number; h: number };

export function equalGap(bounds: Bounds, objects: readonly Bounds[], axis: 'x' | 'y', tolerance: number) {
  const length = axis === 'x' ? 'w' : 'h';
  const other = axis === 'x' ? 'y' : 'x';
  const otherLength = axis === 'x' ? 'h' : 'w';
  const start = bounds[axis];
  const end = start + bounds[length];
  let before = -Infinity;
  let after = Infinity;
  for (const object of objects) {
    if (object[other] >= bounds[other] + bounds[otherLength]) continue;
    if (object[other] + object[otherLength] <= bounds[other]) continue;
    const left = object[axis];
    const right = left + object[length];
    if (right <= start) before = Math.max(before, right);
    if (left >= end) after = Math.min(after, left);
  }
  const gap = (after - before - bounds[length]) / 2;
  const target = before + gap;
  const delta = target - start;
  if (!Number.isFinite(delta) || gap < 0 || Math.abs(delta) > tolerance) return null;
  return { index: 0, target, delta, gap: Math.round(gap * 10) / 10 };
}
