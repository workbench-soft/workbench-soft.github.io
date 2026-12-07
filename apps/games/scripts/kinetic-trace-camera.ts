import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function traceCamera(page: Page) {
  const canvas = page.locator('#replay-canvas');
  await canvas.press('f');
  const fitted = await canvas.screenshot();
  await page.getByRole('button', { name: 'Zoom in on replay', exact: true }).press('Enter');
  assert.notDeepEqual(await canvas.screenshot(), fitted, 'The named zoom-in button works by keyboard');
  const zoomed = await canvas.screenshot();
  await page.getByRole('button', { name: 'Zoom out on replay', exact: true }).press('Enter');
  assert.notDeepEqual(await canvas.screenshot(), zoomed, 'The named zoom-out button works by keyboard');
  await canvas.press('f');
  assert.deepEqual(await canvas.screenshot(), fitted, 'Fit restores the frame after button zoom');
  await page.keyboard.press('ArrowRight');
  const panned = await canvas.screenshot();
  assert.notDeepEqual(panned, fitted, 'A native arrow changes the actual rendered preview camera');
  await page.keyboard.press('+');
  assert.notDeepEqual(await canvas.screenshot(), panned, 'Native zoom changes the actual rendered canvas');
  await page.keyboard.press('-');
  await page.keyboard.press('f');
  assert.deepEqual(await canvas.screenshot(), fitted, 'Native Fit restores the deterministic camera image');
}
