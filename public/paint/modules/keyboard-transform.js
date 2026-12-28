// Generated from src/paint/engine/keyboard-transform.ts. Do not edit directly.
import { arrowDelta } from './keyboard-commands.js';
export function keyboardTransform(bounds, key, shift = false, resize = false) {
  const step = shift ? 10 : 1;
  const { x: dx, y: dy } = arrowDelta(key, step);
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
