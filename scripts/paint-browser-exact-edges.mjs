import assert from 'node:assert/strict';
import { size } from './paint-browser-exact-expected.mjs';
import { blendPixel, premultiplied } from './paint-browser-exact-formulas.mjs';
import { paint } from './paint-browser-exact-tools.mjs';

const { width, height } = size;
const distance = (a, b) => Math.max(...a.map((value, i) => Math.abs(value - b[i])));

function areas(area) {
  return Array.from({ length: width * height }, (_, i) => area(i % width, Math.floor(i / width)));
}

/** A pixel is flat when the shape covers it and its 8 neighbors whole, or leaves them all empty. */
function isFlat(covered, i) {
  const [x, y] = [i % width, Math.floor(i / width)];
  for (let row = Math.max(0, y - 1); row <= Math.min(height - 1, y + 1); row++) {
    for (let col = Math.max(0, x - 1); col <= Math.min(width - 1, x + 1); col++) {
      if (covered[row * width + col] !== covered[i]) return false;
    }
  }
  return covered[i] === 0 || covered[i] === 1;
}

/**
 * `flat` is the largest error away from an edge, in levels. `peak` and `mean` are errors along the edge, as a
 * share of the full change that the shape makes there. `rounding` levels stay out of the peak.
 */
function measure(artwork, layer, { area, opacity }, rounding) {
  const covered = areas(area);
  const found = { flat: 0, peak: 0, mean: 0 };
  let [error, change] = [0, 0];
  covered.forEach((share, i) => {
    const painted = premultiplied([...artwork.subarray(i * 4, i * 4 + 4)]);
    const calculated = (part) => blendPixel(layer[i], paint, 'source-over', (part * opacity) / 100);
    const off = distance(painted, calculated(share));
    if (isFlat(covered, i)) {
      found.flat = Math.max(found.flat, off);
      return;
    }
    const full = distance(calculated(0), calculated(1));
    found.peak = Math.max(found.peak, (off - rounding) / Math.max(1, full));
    error += off;
    change += full;
  });
  return { ...found, mean: error / change };
}

/** Checks one painted shape, and that the same limits reject each wrong result. */
export function assertShape(artwork, layer, { name, expected, wrong }, limits) {
  const broken = (found) => Object.keys(limits).filter((key) => found[key] > limits[key]);
  const found = measure(artwork, layer, expected, limits.flat);
  assert.deepEqual(broken(found), [], `${name}: measured ${JSON.stringify(found)}`);
  for (const [label, other] of Object.entries(wrong)) {
    const missed = measure(artwork, layer, other, limits.flat);
    assert.notDeepEqual(broken(missed), [], `${name} with ${label} must fail: ${JSON.stringify(missed)}`);
  }
  return found;
}
