import assert from 'node:assert/strict';

export const crop = { width: 256, height: 192 };
const at = (x, y) => (y * crop.width + x) * 4;

/** Cuts a part of the photo around the hole and paints the hole magenta. The hole is a square. */
export async function damagePhoto(sharp, photo, { x, y, size }) {
  const { width, height } = await sharp(photo).metadata();
  const clamp = (value, max) => Math.max(0, Math.min(max, value));
  const left = clamp(x - crop.width / 2, width - crop.width);
  const top = clamp(y - crop.height / 2, height - crop.height);
  const area = { left, top, ...crop };
  const original = await sharp(photo).extract(area).ensureAlpha().raw().toBuffer();
  const hole = { left: x - left - size / 2, top: y - top - size / 2, size };
  const damaged = Buffer.from(original);
  for (let row = hole.top; row < hole.top + size; row++)
    for (let column = hole.left; column < hole.left + size; column++) damaged.set([255, 0, 255, 255], at(column, row));
  return { original, damaged, hole, ...crop };
}

const inside = ({ left, top, size }, x, y, grow = 0) =>
  x >= left - grow && x < left + size + grow && y >= top - grow && y < top + size + grow;

const roughness = (data, i) =>
  [0, 1, 2].reduce((sum, c) => {
    const near = data[i + c - 4] + data[i + c + 4] + data[i + c - crop.width * 4] + data[i + c + crop.width * 4];
    return sum + Math.abs(4 * data[i + c] - near);
  }, 0);

/**
 * Compares a repair with the photo before the damage. "Flat" is the error of one even
 * color taken from the 3 px around the hole, the simplest repair there is.
 */
export function compareRepair({ original, damaged, hole }, repaired) {
  const ring = [0, 0, 0, 0];
  const cells = [];
  for (let y = 0; y < crop.height; y++)
    for (let x = 0; x < crop.width; x++) {
      const i = at(x, y);
      if (inside(hole, x, y)) {
        cells.push(i);
        continue;
      }
      assert.equal(repaired.readUInt32LE(i), damaged.readUInt32LE(i), `The photo stays exact at ${x},${y}`);
      if (!inside(hole, x, y, 3)) continue;
      for (let c = 0; c < 3; c++) ring[c] += original[i + c];
      ring[3]++;
    }
  const flat = ring.slice(0, 3).map((sum) => sum / ring[3]);
  const total = { error: 0, flatError: 0, detail: 0, originalDetail: 0 };
  for (const i of cells) {
    assert.equal(repaired[i + 3], 255, 'The repair is opaque');
    for (let c = 0; c < 3; c++) {
      total.error += Math.abs(repaired[i + c] - original[i + c]);
      total.flatError += Math.abs(flat[c] - original[i + c]);
    }
    total.detail += roughness(repaired, i);
    total.originalDetail += roughness(original, i);
  }
  const share = 1 / (cells.length * 3);
  return {
    error: total.error * share,
    flatError: total.flatError * share,
    detailKept: total.detail / total.originalDetail,
    exactPixels: crop.width * crop.height - cells.length,
  };
}
