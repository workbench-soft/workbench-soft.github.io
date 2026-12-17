import { detailRadius } from './color-correction-photo-filter.js';
import type { CorrectionRecord } from './color-correction-stack.js';
import type { DirtyRegion } from './dirty-region.js';

export function photoMargin(records: readonly CorrectionRecord[]) {
  return records.filter((r) => r.enabled && r.recipe.advanced.photo?.amount).length * detailRadius;
}
export function paddedRegion(region: DirtyRegion, size: { width: number; height: number }, pad: number) {
  const x = Math.max(0, region.x - pad),
    y = Math.max(0, region.y - pad);
  return {
    x,
    y,
    w: Math.min(size.width, region.x + region.w + pad) - x,
    h: Math.min(size.height, region.y + region.h + pad) - y,
  };
}
