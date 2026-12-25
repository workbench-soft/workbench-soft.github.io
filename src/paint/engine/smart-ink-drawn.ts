import { inkMask } from './smart-ink.js';
import { groupInk, inkComponents } from './smart-ink-components.js';
import type { InkSample } from './smart-ink-types.js';

const distance = (rgba: Uint8ClampedArray, p: number, color: readonly number[]) =>
  Math.max(...color.map((value, channel) => Math.abs(rgba[p + channel] - value)));
const painted = (bits: Uint8Array) => bits.reduce((sum, bit) => sum + Number(bit > 0), 0);

/**
 * Around a click on thick or crossing strokes the ink outnumbers the paper, so
 * the sample names them the wrong way round. This returns the drawn stroke.
 */
export function drawnInk(rgba: Uint8ClampedArray, w: number, h: number, x: number, y: number, sample: InkSample) {
  const { ink, bg, radius } = sample;
  const clicked = (y * w + x) * 4;
  if (distance(rgba, clicked, bg) >= distance(rgba, clicked, ink)) return sample;
  const strokes = inkMask(rgba, w, h, bg, ink);
  const paper = inkMask(rgba, w, h, ink, bg);
  if (painted(strokes) >= painted(paper)) return sample;
  const stroke = inkComponents(strokes, w, h, x, y).parts.find((part) => part.near === 0);
  if (!stroke) return sample;
  // A panel behind text fills its bounds and keeps the text as ink. Strokes leave them mostly empty.
  const drawn = stroke.area < stroke.width * stroke.height * 0.5;
  const found = drawn || !groupInk(inkComponents(paper, w, h, x, y).parts, radius, w, h, x, y);
  return found ? { ink: bg, bg: ink, radius } : sample;
}
