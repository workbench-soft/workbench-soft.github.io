import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { accessibleMissionControls, accessibleTarget } from './kinetic-a11y-focus.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

async function mobileGoals(page: Page) {
  const toggle = page.locator('#toggle-objective');
  await toggle.tap();
  await paint(page);
  const goal = await page.locator('#objective').boundingBox();
  assert.ok(goal);
  for (const selector of ['#notice', '#view-tools', '#transport-panel', '#reset-mission']) {
    const box = await page.locator(selector).boundingBox();
    assert.ok(box);
    assert.ok(
      box.x + box.width <= goal.x ||
        box.x >= goal.x + goal.width ||
        box.y + box.height <= goal.y ||
        box.y >= goal.y + goal.height,
      selector + ' clears the expanded mission objective',
    );
  }
  for (const group of ['#mission-hint', '.campaign-run-summary']) {
    const details = page.locator(group);
    if (!(await details.evaluate((el) => el.hasAttribute('open')))) await details.locator('summary').tap();
    const buttons = page.locator(group + ' button');
    assert.ok(await buttons.count());
    let bottom = -Infinity;
    for (const button of await buttons.all()) {
      const box = await button.boundingBox();
      assert.ok(box && box.y >= bottom + 8, 'Separate checkpoint controls by at least 8px');
      bottom = box.y + box.height;
    }
  }
  for (const selector of ['#mission-hint button', '.campaign-run-actions button:last-child']) {
    await page.locator(selector).scrollIntoViewIfNeeded();
    await accessibleTarget(page, selector, 44);
  }
  await accessibleTarget(page, '#toggle-objective', 44);
  await toggle.tap();
}

export async function mobileMissionControls(page: Page) {
  await mobileGoals(page);
  await page.setViewportSize({ width: 667, height: 320 });
  await paint(page);
  await mobileGoals(page);
  await page.setViewportSize({ width: 320, height: 234 });
  await paint(page);
  await accessibleMissionControls(page);
}
