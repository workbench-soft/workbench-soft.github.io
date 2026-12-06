import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function traceCamera(page: Page) {
  const canvas = page.locator('#replay-canvas');
  await canvas.press('f');
  const fitted = await canvas.screenshot();
  await page.keyboard.press('ArrowRight');
  const panned = await canvas.screenshot();
  assert.notDeepEqual(panned, fitted, 'A native arrow changes the actual rendered preview camera');
  await page.keyboard.press('+');
  assert.notDeepEqual(await canvas.screenshot(), panned, 'Native zoom changes the actual rendered canvas');
  await page.keyboard.press('-');
  await page.keyboard.press('f');
  assert.deepEqual(await canvas.screenshot(), fitted, 'Native Fit restores the deterministic camera image');
}
