import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { drag } from './paint-browser-move.mjs';
import {
  assertZeroStrength,
  chooseRetouchTool,
  measureStroke,
  openRetouchRaster,
  readRaster,
} from './paint-browser-retouch-raster.mjs';

const pore = { x: 40, y: 30 };
const base = [190, 149, 126];

// Skin with fine noise and one pore, a dark feature from x=70, then translucent and empty rows.
function skin(x, y) {
  if (y >= 60) return [0, 0, 0, 0];
  if (x >= 70) return [48, 70, 86, 255];
  const noise = x === pore.x && y === pore.y ? -26 : (((x * 7 + y * 13) % 5) - 2) * 4;
  return [...base.map((channel) => channel + noise), y >= 50 ? 128 : 255];
}

function roughness({ at }, [left, right], [top, bottom]) {
  let total = 0;
  for (let y = top; y < bottom; y++)
    for (let x = left; x < right; x++) total += Math.abs(at(x, y)[0] - at(x + 1, y)[0]);
  return total / ((right - left) * (bottom - top));
}

const changedPixels = (a, b) =>
  a.data.reduce((sum, _, i) => sum + (i % 4 === 0 && [0, 1, 2].some((c) => a.data[i + c] !== b.data[i + c])), 0);

async function verifySelection(page, before, from, to) {
  await page.locator('[data-tool="rectSelect"]').click();
  await page.locator('#selectionFeather').fill('8');
  await drag(page, { x: 20, y: 20 }, { x: 60, y: 50 });
  await chooseRetouchTool(page, 'smoothing');
  const after = await measureStroke(page, { size: 60, strength: 100, feather: 0 }, from, to);
  const reduction = (rows) => roughness(before, [30, 50], rows) - roughness(after, [30, 50], rows);
  assert.ok(reduction([33, 38]) > reduction([21, 24]) && reduction([21, 24]) > 0, 'A soft selection scales smoothing');
  for (let x = 0; x < 70; x++) assert.deepEqual(after.at(x, 19), before.at(x, 19), 'Pixels outside it stay exact');
}

export async function verifySmoothing(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    await openRetouchRaster(page, { width: 96, height: 72, color: skin, tool: 'smoothing' });
    const before = await readRaster(page);
    const from = { x: 25, y: 30 };
    const to = { x: 80, y: 30 };
    const settings = { size: 24, strength: 50, feather: 50 };
    const normal = await measureStroke(page, settings, from, to);
    const strong = await measureStroke(page, { ...settings, strength: 100 }, from, to);
    const area = [
      [45, 65],
      [26, 34],
    ];
    const [rough, softer, softest] = [before, normal, strong].map((image) => roughness(image, ...area));
    assert.ok(softer < rough * 0.8 && softest < softer, `Strength controls smoothing: ${[rough, softer, softest]}`);
    const contrast = ({ at }) => base[0] - at(pore.x, pore.y)[0];
    assert.ok(contrast(normal) > contrast(before) * 0.6, `Normal strength keeps the pore: ${contrast(normal)}`);
    for (let y = 0; y < 50; y++) {
      assert.deepEqual(strong.at(70, y), before.at(70, y), 'The dark side of an edge stays exact');
      assert.ok(Math.abs(strong.at(69, y)[0] - base[0]) <= 8, 'The skin side takes no dark halo');
    }

    const small = await measureStroke(page, { ...settings, size: 8 }, from, to);
    assert.ok(changedPixels(before, small) < changedPixels(before, normal) / 2, 'Size sets the brush area');
    const hard = await measureStroke(page, { ...settings, feather: 0 }, from, to);
    assert.ok(roughness(hard, [30, 60], [20, 23]) < roughness(normal, [30, 60], [20, 23]), 'Feather softens the rim');

    const low = { x: 45, y: 58 };
    const alpha = await measureStroke(page, { ...settings, strength: 100 }, { x: 25, y: 58 }, low);
    assert.ok(roughness(alpha, [28, 44], [51, 59]) < roughness(before, [28, 44], [51, 59]), 'Translucent skin smooths');
    alpha.data.forEach((value, i) => {
      if (i % 4 === 3 || !before.data[i - (i % 4) + 3])
        assert.equal(value, before.data[i], 'Alpha and empty stay exact');
    });
    await assertZeroStrength(page, from, to);
    await verifySelection(page, before, from, to);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
