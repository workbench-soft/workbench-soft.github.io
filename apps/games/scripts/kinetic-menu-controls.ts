import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function checkMenuControls(page: Page) {
  const back = page.locator('#menu-back');
  const sound = page.locator('.soundtrack-control > button');
  const panel = page.locator('#soundtrack-panel');
  const a = await back.boundingBox();
  const b = await sound.boundingBox();
  const viewport = page.viewportSize();
  assert.ok(a && b && viewport);
  for (const box of [a, b]) {
    assert.ok(box.width >= 48 && box.height >= 48);
    assert.ok(box.x >= 0 && box.x + box.width <= viewport.width);
    assert.ok(box.y >= 0 && box.y + box.height <= viewport.height);
  }
  assert.ok(Math.max(b.x - a.x - a.width, a.x - b.x - b.width) >= 8);
  await sound.click();
  await panel.waitFor();
  const box = await panel.boundingBox();
  assert.ok(box && box.y >= b.y + b.height && box.y + box.height <= viewport.height);
  assert.ok(box.x >= 0 && box.x + box.width <= viewport.width);
  await panel.locator('input').focus();
  await page.keyboard.press('Escape');
  await panel.waitFor({ state: 'hidden' });
  assert.ok(await sound.evaluate((node) => document.activeElement === node));
  await back.click();
  await page.locator('[data-menu-mode="lessons"]:focus').waitFor();
}
