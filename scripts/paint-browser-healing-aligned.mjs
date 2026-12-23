import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { drag } from './paint-browser-move.mjs';
import { chooseRetouchTool, openRetouchRaster, readRaster, setRetouchBrush } from './paint-browser-retouch-raster.mjs';

const width = 200;
const height = 80;
const source = { x: 30, y: 20 };
const first = { x: 30, y: 60 };
const second = { x: 90, y: 60 };
const cloneSource = { x: 150, y: 20 };
// The upper half has a different texture at each x, so the pixels tell which source a stroke read.
const texture = (x, y) => 150 + (y < 40 ? ((x * x * 7 + y * 13) % 41) - 20 : 0);

async function client(page, { x, y }) {
  const box = await page.locator('#image').boundingBox();
  return { x: box.x + ((x + 0.5) * box.width) / width, y: box.y + ((y + 0.5) * box.height) / height };
}

async function pick(page, point) {
  const { x, y } = await client(page, point);
  await page.locator('#sample').click();
  await page.mouse.click(x, y);
}

async function assertMarker(page, point, message) {
  const want = await client(page, point);
  const mark = async () => {
    const box = await page.locator('#cloneAnchor').boundingBox();
    return box && Math.hypot(box.x + box.width / 2 - want.x, box.y + box.height / 2 - want.y);
  };
  for (let i = 0; i < 40 && !((await mark()) < 3); i++) await page.waitForTimeout(25);
  const distance = await mark();
  assert.ok(distance !== null && distance < 3, `${message}: ${distance} px off`);
}

const patch = (raster) =>
  Array.from({ length: 400 }, (_, i) => raster.at(second.x - 10 + (i % 20), second.y - 10 + Math.floor(i / 20))[0]);

/** Heals the second spot and returns its pixels, then undoes every stroke. */
async function heal(page, from, strokes) {
  await pick(page, from);
  for (const point of strokes) await drag(page, point, point);
  const result = patch(await readRaster(page));
  for (const _ of strokes) await page.locator('#undo').click();
  assert.equal(await page.locator('#undo').isDisabled(), true, 'Each stroke is one entry and picking adds none');
  return result;
}

// R04a: each source tool keeps its own source, and Aligned keeps the Healing offset between strokes.
export async function verifyHealingAligned(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    const color = (x, y) => [texture(x, y), texture(x, y), texture(x, y), 255];
    await openRetouchRaster(page, { width, height, color, tool: 'healing' });
    await setRetouchBrush(page, { size: 16, strength: 100, feather: 0 });
    const near = await heal(page, source, [second]);
    const far = await heal(page, { x: 90, y: 20 }, [second]);
    assert.notDeepEqual(near, far, 'The two sources leave different pixels');
    assert.deepEqual(await heal(page, source, [first, second]), near, 'Unaligned strokes start at the source');
    await assertMarker(page, source, 'Undo keeps the source and its marker');

    await page.locator('#aligned').check();
    assert.deepEqual(await heal(page, source, [first, second]), far, 'An aligned stroke keeps the first offset');
    const at = await client(page, { x: 120, y: 60 });
    await page.mouse.move(at.x, at.y);
    await assertMarker(page, { x: 120, y: 20 }, 'The marker follows the aligned offset between strokes');
    await page.mouse.down();
    const next = await client(page, { x: 140, y: 60 });
    await page.mouse.move(next.x, next.y, { steps: 4 });
    await assertMarker(page, { x: 140, y: 20 }, 'The marker follows the offset during a stroke');
    await page.mouse.up();
    await page.locator('#undo').click();

    await chooseRetouchTool(page, 'clone');
    assert.equal(await page.locator('#cloneAnchor').isVisible(), false, 'Clone has no source of its own yet');
    assert.equal(await page.locator('#alignedOption').isVisible(), false, 'Clone has no Aligned setting');
    await pick(page, cloneSource);
    await page.locator('#sample').click();
    await page.locator('#sample').click();
    await assertMarker(page, cloneSource, 'Canceling a pick keeps the Clone source');
    await chooseRetouchTool(page, 'healing');
    await page.locator('#aligned').uncheck();
    await assertMarker(page, source, 'Healing kept its own source');
    assert.equal(await page.locator('#undo').isDisabled(), true, 'Sources add no history');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
