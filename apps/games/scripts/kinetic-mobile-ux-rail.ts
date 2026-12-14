import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function assertVerticalRail(page: Page) {
  const rail = page.locator('.mission-part-rail-list');
  const items = await rail
    .locator('.mission-part-choice')
    .evaluateAll((nodes) =>
      nodes.map((node) => ({ x: node.getBoundingClientRect().x, y: node.getBoundingClientRect().y })),
    );
  assert.ok(items.every((item, index) => !index || (item.x === items[0].x && item.y > items[index - 1].y)));
  const scroll = page.locator('#library-panel .panel-body');
  assert.equal(await scroll.evaluate((node) => getComputedStyle(node).overflowY), 'auto');
  assert.ok(await scroll.evaluate((node) => node.scrollWidth <= node.clientWidth));
}
