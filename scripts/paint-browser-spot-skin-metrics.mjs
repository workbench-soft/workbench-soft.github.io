const luma = (data, i) => data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;

/** Mean of a measure over the pixels between two distances from a point. */
function around({ width }, { x, y }, from, to, measure) {
  let sum = 0;
  let count = 0;
  for (let row = Math.floor(y - to); row <= y + to; row++) {
    for (let col = Math.floor(x - to); col <= x + to; col++) {
      const away = Math.hypot(col - x, row - y);
      if (away < from || away > to) continue;
      sum += measure((row * width + col) * 4);
      count++;
    }
  }
  return sum / count;
}

/** How far a pixel stands out from its four neighbors. A flat fill gives about 0. */
const fine =
  ({ width, data }) =>
  (i) =>
    Math.abs(4 * luma(data, i) - [-4, 4, -width * 4, width * 4].reduce((sum, d) => sum + luma(data, i + d), 0));

/** Compares the middle of the healed spot with the untouched skin just outside the brush. */
export function measureSkin(before, after, point, size) {
  const core = size / 4;
  const edge = size / 2 + 2;
  const ring = [edge, edge + Math.max(6, size / 4)];
  const tone = (raster) => (i) => luma(raster.data, i);
  const skin = around(before, point, ...ring, fine(before));
  return {
    textureBefore: around(before, point, 0, core, fine(before)) / skin,
    texture: around(after, point, 0, core, fine(after)) / skin,
    toneOffset: around(after, point, 0, core, tone(after)) - around(before, point, ...ring, tone(before)),
  };
}

/** Spread of the 7 x 7 mean brightness. Pores average out, a dark mark does not. */
export function markStrength({ width, data }, { x, y }, radius) {
  const means = [];
  for (let row = y - radius; row <= y + radius; row += 2) {
    for (let col = x - radius; col <= x + radius; col += 2) {
      if (Math.hypot(col - x, row - y) > radius) continue;
      let sum = 0;
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) sum += luma(data, ((row + dy) * width + col + dx) * 4);
      means.push(sum / 49);
    }
  }
  return Math.max(...means) - Math.min(...means);
}
