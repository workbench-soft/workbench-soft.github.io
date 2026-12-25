// Generated from src/paint/engine/smart-ink-drawn.ts. Do not edit directly.
import { inkMask } from './smart-ink.js';
import { groupInk, inkComponents } from './smart-ink-components.js';
const distance = (rgba, p, color) => Math.max(...color.map((value, channel) => Math.abs(rgba[p + channel] - value)));
const painted = (bits) => bits.reduce((sum, bit) => sum + Number(bit > 0), 0);
export function drawnInk(rgba, w, h, x, y, sample) {
  const { ink, bg, radius } = sample;
  const clicked = (y * w + x) * 4;
  if (distance(rgba, clicked, bg) >= distance(rgba, clicked, ink)) return sample;
  const strokes = inkMask(rgba, w, h, bg, ink);
  const paper = inkMask(rgba, w, h, ink, bg);
  if (painted(strokes) >= painted(paper)) return sample;
  const stroke = inkComponents(strokes, w, h, x, y).parts.find((part) => part.near === 0);
  if (!stroke) return sample;
  const drawn = stroke.area < stroke.width * stroke.height * 0.5;
  const found = drawn || !groupInk(inkComponents(paper, w, h, x, y).parts, radius, w, h, x, y);
  return found ? { ink: bg, bg: ink, radius } : sample;
}
