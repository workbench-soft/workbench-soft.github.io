import assert from 'node:assert/strict';
import { join } from 'node:path';

const luma = (data, i) => data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;

function distance({ from, to }, x, y) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const t = Math.max(0, Math.min(1, ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - from.x - t * dx, y - from.y - t * dy);
}

/** How much darker the crease is than the skin on both sides, along the middle of the stroke. */
export function creaseDepth({ width, data }, { from, to }, side) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const normal = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
  const at = (x, y) => luma(data, (Math.round(y) * width + Math.round(x)) * 4);
  let depth = 0;
  for (let step = 2; step <= 8; step++) {
    const x = from.x + ((to.x - from.x) * step) / 10;
    const y = from.y + ((to.y - from.y) * step) / 10;
    // The hand-picked line can miss the darkest pixel by one, so take the darkest of three.
    const center = Math.min(...[-1, 0, 1].map((n) => at(x + normal.x * n, y + normal.y * n)));
    const skin = [-side, side].map((n) => at(x + normal.x * n, y + normal.y * n));
    depth += (skin[0] + skin[1]) / 2 - center;
  }
  return depth / 7;
}

/** Tone and fine texture under the brush. Pixels outside it and all alpha must stay exact. */
export function strokeStats(before, after, stroke, size) {
  const { width, data } = before;
  const sums = { before: 0, after: 0, roughBefore: 0, roughAfter: 0, count: 0 };
  const rough = (pixels, i) =>
    Math.abs(4 * luma(pixels, i) - [-4, 4, -width * 4, width * 4].reduce((sum, d) => sum + luma(pixels, i + d), 0));
  for (let i = 0; i < data.length; i += 4) {
    const away = distance(stroke, (i / 4) % width, Math.floor(i / 4 / width));
    assert.equal(after.data[i + 3], data[i + 3], 'Alpha stays exact');
    if (away > size / 2 + 1)
      assert.equal(after.data.readUInt32LE(i), data.readUInt32LE(i), 'Pixels outside the brush stay exact');
    if (away > size / 4) continue;
    sums.before += luma(data, i);
    sums.after += luma(after.data, i);
    sums.roughBefore += rough(data, i);
    sums.roughAfter += rough(after.data, i);
    sums.count++;
  }
  return {
    toneChange: (sums.after - sums.before) / sums.count,
    textureKept: sums.roughAfter / sums.roughBefore,
  };
}

export async function writePortraitCrop(sharp, output, name, { width, data }, { from, to }) {
  await sharp(data, { raw: { width, height: data.length / 4 / width, channels: 4 } })
    .extract({ left: ((from.x + to.x) >> 1) - 32, top: ((from.y + to.y) >> 1) - 32, width: 64, height: 64 })
    .resize(384, 384, { kernel: 'cubic' })
    .png()
    .toFile(join(output, `${name}.png`));
}
