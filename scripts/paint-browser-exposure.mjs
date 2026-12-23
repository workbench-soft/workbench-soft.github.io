import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { linear } from './paint-browser-auto-photography-fixtures.mjs';
import { drag } from './paint-browser-move.mjs';
import {
  assertZeroStrength,
  chooseRetouchTool,
  measureStroke,
  openRetouchRaster,
  readRaster,
} from './paint-browser-retouch-raster.mjs';

const bands = [
  [45, 38, 32],
  [150, 113, 92],
  [250, 190, 150],
  [0, 0, 0],
  [255, 255, 255],
];
const middle = (band) => band * 20 + 10;
const from = { x: 6, y: 30 };
const to = { x: 94, y: 30 };
const settings = { size: 24, strength: 30, feather: 50 };

// Shadow, skin, highlight, black and white bands, then translucent and empty rows.
export function tones(x, y) {
  if (y >= 60) return [0, 0, 0, 0];
  return [...bands[Math.floor(x / 20)], y >= 50 ? 128 : 255];
}

function assertHue(before, after, label) {
  const ratio = ([r, g, b]) => [linear(g) / linear(r), linear(b) / linear(r)];
  const [was, now] = [ratio(before), ratio(after)];
  for (const i of [0, 1]) assert.ok(Math.abs(now[i] / was[i] - 1) < 0.12, `${label} keeps hue: ${before} to ${after}`);
}

async function verifySoftSelection(page, tool, before) {
  await page.locator('[data-tool="rectSelect"]').click();
  await page.locator('#selectionFeather').fill('8');
  await drag(page, { x: 22, y: 20 }, { x: 58, y: 48 });
  await chooseRetouchTool(page, tool);
  const after = await measureStroke(page, { ...settings, size: 60, feather: 0 }, { x: 30, y: 34 }, { x: 50, y: 34 });
  const change = (y) => Math.abs(after.at(30, y)[0] - before.at(30, y)[0]);
  assert.ok(change(34) > change(21) && change(21) > 0, `${tool} follows a soft selection`);
  assert.deepEqual(after.at(30, 19), before.at(30, 19), 'Pixels outside the selection stay exact');
}

async function verifyDirection(browser, url, tool) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const sign = tool === 'dodge' ? 1 : -1;
  try {
    await openRetouchRaster(page, { width: 100, height: 72, color: tones, tool });
    const before = await readRaster(page);
    const change = (image, x, y) => sign * (image.at(x, y)[0] - before.at(x, y)[0]);
    const normal = await measureStroke(page, settings, from, to);
    for (const band of [0, 1]) {
      assert.ok(change(normal, middle(band), 30) > 3, `${tool} moves tone ${band} in its direction`);
      assertHue(before.at(middle(band), 30), normal.at(middle(band), 30), tool);
    }
    assert.deepEqual(normal.at(middle(3), 30), [0, 0, 0, 255], 'Black stays black');
    const strong = await measureStroke(page, { ...settings, strength: 100 }, from, to);
    assert.ok(change(strong, middle(1), 30) > change(normal, middle(1), 30), 'Strength sets the exposure');
    const highlight = strong.at(middle(2), 30);
    assertHue(before.at(middle(2), 30), highlight, tool + ' highlight');
    if (tool === 'dodge') {
      assert.ok(highlight[1] < 200 && highlight[2] < 160, `Dodge does not whiten a highlight: ${highlight}`);
      assert.deepEqual(strong.at(middle(4), 30), [255, 255, 255, 255], 'White stays white');
    }

    const small = await measureStroke(page, { ...settings, size: 8 }, from, to);
    assert.deepEqual(small.at(middle(1), 23), before.at(middle(1), 23), 'Size sets the brush area');
    assert.ok(change(normal, middle(1), 23) > 0);
    const hard = await measureStroke(page, { ...settings, feather: 0 }, from, to);
    assert.ok(change(hard, middle(1), 21) > change(normal, middle(1), 21), 'Feather softens the rim');

    const alpha = await measureStroke(page, settings, { x: 24, y: 58 }, { x: 36, y: 58 });
    assert.ok(change(alpha, 30, 55) > 0, 'Translucent pixels change');
    alpha.data.forEach((value, i) => {
      if (i % 4 === 3 || !before.data[i - (i % 4) + 3])
        assert.equal(value, before.data[i], 'Alpha and empty stay exact');
    });
    await assertZeroStrength(page, from, to);
    await verifySoftSelection(page, tool, before);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

export async function verifyExposure(browser, url) {
  for (const tool of ['dodge', 'burn']) await verifyDirection(browser, url, tool);
}
