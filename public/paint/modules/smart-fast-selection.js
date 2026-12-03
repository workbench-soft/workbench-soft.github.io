import { flood } from './flood-fill.js';
import { findInk, inkMask } from './smart-ink.js';
import { inkComponents, groupInk } from './smart-ink-components.js';
import { illustrationBand, extendIllustration } from './smart-illustration.js';

export function fastObjectMask(rgba, w, h, x, y) {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || rgba?.length !== w * h * 4) return null;
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= w || y >= h) return null;
  const sample = findInk(rgba, w, h, x, y);
  if (!sample) {
    if (rgba[(y * w + x) * 4 + 3] < 16) return null;
    const region = flood(rgba, w, h, x, y, 24, true);
    let area = 0;
    for (const bit of region) if (bit) area++;
    return area >= 3 && area < w * h * 0.45 ? region : null;
  }
  const bits = inkMask(rgba, w, h, sample.ink, sample.bg);
  const { labels, parts } = inkComponents(bits, w, h, x, y);
  const ids = groupInk(parts, sample.radius, w, h, x, y);
  if (!ids) return null;
  const band = illustrationBand(parts, ids, sample.radius, w, h);
  if (band) for (const part of band.parts) ids.add(part.id);
  for (let i = 0; i < bits.length; i++) {
    if (!ids.has(labels[i])) bits[i] = 0;
  }
  if (band) extendIllustration(bits, rgba, w, h, band, sample);
  return bits;
}
