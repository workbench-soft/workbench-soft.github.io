import assert from 'node:assert/strict';

const luma = (data, i) => data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;

/** The opaque part of a forest in a public domain photo, with a clear strip and a half-clear strip. */
export async function tiltShiftFixture(sharp, photo) {
  const { data, info } = await sharp(photo)
    .extract({ left: 40, top: 500, width: 480, height: 320 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % width;
    if (x >= 440) data[i + 3] = x >= 460 ? 0 : 128;
  }
  const png = await sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();
  return { width, height, png };
}

/** Distance of a pixel from the middle of the sharp band, worked out from the settings alone. */
function bandOf(width, height, { position, width: focus, angle }) {
  const radians = (angle * Math.PI) / 180;
  const normal = { x: -Math.sin(radians), y: Math.cos(radians) };
  const span = Math.abs(normal.x) * width + Math.abs(normal.y) * height;
  const offset = (position / 100 - 0.5) * span;
  const distance = (x, y) => Math.abs((x + 0.5 - width / 2) * normal.x + (y + 0.5 - height / 2) * normal.y - offset);
  return { distance, half: (focus / 200) * span, feather: span * 0.18 };
}

/** The sharp band keeps every byte. Outside it the fine detail goes and the alpha stays. */
export function compareTiltShift(before, after, settings) {
  const { width, data } = before;
  const height = data.length / 4 / width;
  const { distance, half, feather } = bandOf(width, height, settings);
  const detail = { before: 0, after: 0, pixels: 0, sharp: 0 };
  const rough = (pixels, i) =>
    Math.abs(4 * luma(pixels, i) - [-4, 4, -width * 4, width * 4].reduce((sum, d) => sum + luma(pixels, i + d), 0));
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;
      assert.equal(after.data[i + 3], data[i + 3], `Alpha stays exact at ${x},${y}`);
      const away = distance(x, y);
      if (away < half - 1) {
        assert.equal(after.data.readUInt32LE(i), data.readUInt32LE(i), `The sharp band stays exact at ${x},${y}`);
        detail.sharp++;
      }
      if (away < half + feather || x > 420) continue;
      detail.before += rough(data, i);
      detail.after += rough(after.data, i);
      detail.pixels++;
    }
  }
  assert.ok(detail.sharp > 1000 && detail.pixels > 1000, 'Both areas are part of the picture');
  return { sharpPixels: detail.sharp, blurredPixels: detail.pixels, detailKept: detail.after / detail.before };
}
