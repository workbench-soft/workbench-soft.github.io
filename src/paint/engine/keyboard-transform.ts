// Shared keyboard geometry: the same transform path handles pointer and key input.
import type { DirtyRegion } from './dirty-region.js';

export function keyboardTransform(bounds: DirtyRegion, key: string, shift = false, resize = false) {
  const step = shift ? 10 : 1;
  const dx = key === 'ArrowLeft' ? -step : key === 'ArrowRight' ? step : 0;
  const dy = key === 'ArrowUp' ? -step : key === 'ArrowDown' ? step : 0;
  const rotate = key === '[' || key === ']';
  const cx = bounds.x + bounds.w / 2;
  const cy = bounds.y + bounds.h / 2;
  const angle = ((key === '[' ? -1 : 1) * Math.PI) / 12;
  const start = rotate ? { x: cx + 10, y: cy } : { x: bounds.x, y: bounds.y };
  const end = rotate
    ? { x: cx + 10 * Math.cos(angle), y: cy + 10 * Math.sin(angle) }
    : { x: start.x + dx, y: start.y + dy };
  return { start, end, handle: resize && !rotate ? 3 : -1, rotate };
}
