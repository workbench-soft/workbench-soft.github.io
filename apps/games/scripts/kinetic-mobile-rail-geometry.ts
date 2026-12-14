import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function assertVerticalPartsRail(page: Page, originalWidth: number) {
  const board = await page.locator('#board').boundingBox();
  const panel = await page.locator('#library-panel').boundingBox();
  assert.ok(board && panel && panel.x + panel.width <= board.x + 1, 'Parts is docked to the left');
  assert.ok(panel.width <= originalWidth * 0.4 + 1, 'Quick parts retains most of the canvas width');
  const rail = page.locator('.mission-part-rail-list');
  const items = await rail
    .locator('.mission-part-choice')
    .evaluateAll((nodes) =>
      nodes.map((node) => ({ x: node.getBoundingClientRect().x, y: node.getBoundingClientRect().y })),
    );
  assert.ok(items.length > 0, 'The rail contains parts');
  assert.ok(items.every((item, index) => !index || (item.x === items[0].x && item.y > items[index - 1].y)));
  const scroll = page.locator('#library-panel .panel-body');
  assert.equal(await scroll.evaluate((node) => getComputedStyle(node).overflowY), 'auto');
  assert.ok(await scroll.evaluate((node) => node.scrollWidth <= node.clientWidth));
  const scrolling = await scroll.evaluate((node) => {
    const before = node.scrollTop;
    const overflow = node.scrollHeight > node.clientHeight;
    node.scrollTop = node.scrollHeight;
    const reachedEnd = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
    node.scrollTop = before;
    return !overflow || reachedEnd;
  });
  assert.ok(scrolling, 'Overflowing parts are reachable by vertical scrolling');
}
