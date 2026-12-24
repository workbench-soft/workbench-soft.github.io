import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { drag } from './paint-browser-move.mjs';
import { chooseRetouchTool, measureStroke, openRetouchRaster, readRaster } from './paint-browser-retouch-raster.mjs';

const size = { width: 100, height: 72 };
const spot = { x: 30, y: 24 };
const light = { x: 70, y: 24 };
const edge = { x: 50, y: 56 };

// Skin with a fine grain and one dark spot. Below, two flat colors meet at x 50.
function color(x, y) {
  if (y >= 44) return x < 50 ? [214, 65, 53, 255] : [52, 103, 194, 255];
  if (Math.abs(x - spot.x) < 2 && Math.abs(y - spot.y) < 2) return [71, 51, 41, 255];
  const grain = ((x * 7 + y * 13) % 5) * 3 - 6;
  return [170 + grain, 130 + grain, 108 + grain, 255];
}

const right = ({ x, y }) => ({ x: x + 8, y });
const repaired = (before, after) => assert.ok(after[0] > before[0] + 60, `the spot is repaired: ${before} to ${after}`);
const lighter = (before, after) => assert.ok(after[0] > before[0], 'the skin is lighter');
const darker = (before, after) => assert.ok(after[0] < before[0], 'the skin is darker');
const carried = (before, after) => assert.ok(after[0] > before[0], 'red moves into the blue side');
const strokes = [
  { tool: 'smudge', from: edge, look: { x: 54, y: 56 }, check: carried },
  { tool: 'spotHealing', from: spot, to: spot, check: repaired },
  { tool: 'healing', source: light, from: spot, to: spot, check: repaired },
  { tool: 'clone', source: light, from: spot, to: spot, amount: 'opacity', check: repaired },
  { tool: 'smoothing', from: light },
  { tool: 'dodge', from: light, check: lighter },
  { tool: 'burn', from: light, check: darker },
];

async function verifyTool(page, before, { tool, source, from, to = right(from), look = from, amount, check }) {
  await chooseRetouchTool(page, tool);
  if (source) {
    await page.locator('#sample').click();
    await drag(page, source, source);
    await page.locator('#cloneAnchor').waitFor({ state: 'visible' });
  }
  const after = await measureStroke(page, { size: 12, feather: 50, [amount ?? 'strength']: 100 }, from, to);
  check?.(before.at(look.x, look.y), after.at(look.x, look.y));
  for (let i = 0; i < size.width * size.height; i++) {
    const [x, y] = [i % size.width, Math.floor(i / size.width)];
    // The brush reaches 6 px, plus 1 px for its soft rim and 1 px for the rounding of the pointer.
    if (x >= from.x - 8 && x <= to.x + 8 && Math.abs(y - from.y) <= 8) continue;
    assert.deepEqual(after.at(x, y), before.at(x, y), `${x}, ${y} is outside the stroke`);
  }
}

async function verifyLiquify(page, before) {
  await page.locator('#liquify').click();
  const dialog = page.getByRole('dialog', { name: 'Liquify' });
  await dialog.getByLabel('Mode').selectOption('bloat');
  await dialog.getByRole('application', { name: 'Image to reshape' }).focus();
  for (const key of ['Space', 'ArrowRight', 'Space']) await page.keyboard.press(key);
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  assert.ok(!(await readRaster(page)).data.equals(before.data), 'Apply changes the image');
  await page.locator('#undo').click();
  assert.ok((await readRaster(page)).data.equals(before.data), 'Undo restores every byte');
}

/** Each retouch tool of the released editor loads its files, edits the image and is one exact Undo step. */
export async function verifyProductionRetouch(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const missing = [];
  page.on('response', (response) => {
    if (response.status() >= 400) missing.push(response.status() + ' ' + new URL(response.url()).pathname);
  });
  let tool = 'project';
  try {
    await openRetouchRaster(page, { ...size, color, tool: strokes[0].tool });
    const before = await readRaster(page);
    for (const stroke of strokes) {
      tool = stroke.tool;
      await verifyTool(page, before, stroke);
    }
    tool = 'liquify';
    await verifyLiquify(page, before);
    assert.deepEqual(missing, [], 'every file loads');
    assert.deepEqual(errors, []);
    console.log(`Retouch: ${strokes.length} tools and Liquify edit the image with exact Undo`);
  } catch (error) {
    throw new Error(`${tool}: ${error.message} ${missing.join(', ')}`, { cause: error });
  } finally {
    await page.close();
  }
}
