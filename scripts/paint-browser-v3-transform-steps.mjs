import assert from 'node:assert/strict';
import { draw } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { liveLayers } from './paint-browser-v3-edit-steps.mjs';
import { retouchLayers } from './paint-browser-v3-retouch-project.mjs';

export const tool = (page, id) => page.locator(`[data-tool="${id}"]`).click();
const top = (room) => liveLayers(room).at(-1);

export const transformKey = (key) => async (page) => {
  await tool(page, 'transform');
  await page.locator('#stage').focus();
  await page.keyboard.press(key);
};
async function dragHandle(page, selector, dx, dy) {
  const box = await page.locator(selector).boundingBox();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 6 });
  await page.mouse.up();
}
const selectArea = async (page) => {
  await tool(page, 'rectSelect');
  await drag(page, { x: 24, y: 18 }, { x: 40, y: 30 });
};
const layers = (count) => (room) => assert.equal(liveLayers(room).length, count);

export const transformSteps = [
  {
    name: 'move',
    run: transformKey('Shift+ArrowRight'),
    operations: 1,
    check: (room) => assert.equal(top(room).object.originalRaster.matrix[4], 10, 'The move stays editable'),
  },
  { name: 'rotate', run: transformKey(']'), operations: 1 },
  { name: 'resize', run: (page) => dragHandle(page, '[data-transform-corner="0"]', 8, 6), operations: 1 },
  {
    name: 'copy a selection to a layer',
    async run(page) {
      await selectArea(page);
      await page.locator('#liftCopy').click();
    },
    operations: 1,
    check(room) {
      layers(3)(room);
      const { rect } = room.results.at(-1);
      assert.equal(rect.w * rect.h, 1, 'A copy only marks the source layer');
    },
  },
  {
    name: 'stroke on the lifted object',
    run: (page) => draw(page, '#2b9bd0', { x: 26, y: 22 }, { x: 36, y: 22 }),
    operations: 1,
    check: (room, before) => assert.equal(room.results.length, before.results.length, 'It stays a sparse patch'),
  },
  {
    name: 'cut a selection to a layer',
    async run(page) {
      await select(page, retouchLayers.target);
      await selectArea(page);
      await page.locator('#liftCut').click();
    },
    operations: 1,
    check: layers(4),
  },
  {
    name: 'delete selected pixels',
    async run(page) {
      await select(page, retouchLayers.target);
      await tool(page, 'rectSelect');
      await drag(page, { x: 50, y: 20 }, { x: 60, y: 30 });
      await page.keyboard.press('Delete');
    },
    operations: 1,
    check: layers(4),
  },
  {
    name: 'resize selected pixels',
    async run(page) {
      await tool(page, 'rectSelect');
      await drag(page, { x: 62, y: 18 }, { x: 78, y: 30 });
      await dragHandle(page, '[data-corner="nw"]', -6, -5);
    },
    operations: 1,
    check: layers(4),
  },
];
