import assert from 'node:assert/strict';

const at = ({ width, data }, x, y) => [...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 3)];
const mean = (colors) => [0, 1, 2].map((c) => colors.reduce((sum, color) => sum + color[c], 0) / colors.length);

/** Where the face ends on a row: the point halfway between the skin and the background color. */
export function faceEdge(raster, y, { skin, background }) {
  const patch = (x) => mean([-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => at(raster, x + dx, y + dy))));
  const face = patch(skin);
  const back = patch(background);
  const axis = face.map((value, c) => back[c] - value);
  const length = axis.reduce((sum, value) => sum + value * value, 0);
  const share = (x) => at(raster, x, y).reduce((sum, value, c) => sum + (value - face[c]) * axis[c], 0) / length;
  const step = Math.sign(background - skin);
  for (let x = skin; x !== background; x += step) {
    const [here, next] = [share(x), share(x + step)];
    if (here < 0.5 && next >= 0.5) return x + (step * (0.5 - here)) / (next - here);
  }
  throw new Error('No face edge on row ' + y);
}

/** Every pixel farther from the stroke than the brush reaches keeps its bytes. All alpha stays. */
export function assertOnlyUnderBrush(before, after, { from, to }, size) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  let changed = 0;
  let kept = 0;
  for (let i = 0; i < before.data.length; i += 4) {
    const x = (i / 4) % before.width;
    const y = Math.floor(i / 4 / before.width);
    const t = Math.max(0, Math.min(1, ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy || 1)));
    const away = Math.hypot(x - from.x - t * dx, y - from.y - t * dy);
    const same = after.data.readUInt32LE(i) === before.data.readUInt32LE(i);
    assert.equal(after.data[i + 3], before.data[i + 3], 'Alpha stays exact');
    if (away > size / 2 + 1.5) {
      assert.ok(same, `The background stays exact at ${x},${y}`);
      kept++;
    } else if (!same) changed++;
  }
  assert.ok(changed > 50, 'The stroke changes the face');
  return { changedPixels: changed, keptPixels: kept };
}

/** Mean brightness of a 5 x 5 px patch. */
export function tone(raster, { x, y }) {
  const colors = Array.from({ length: 25 }, (_, i) => at(raster, x - 2 + (i % 5), y - 2 + Math.floor(i / 5)));
  const [r, g, b] = mean(colors);
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
