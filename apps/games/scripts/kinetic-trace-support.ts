import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export async function traceDetails(page: Page, id: 'replay' | 'inspection') {
  await openPanel(page, 'inspector');
  const details = page.locator('#' + id + '-details');
  if ((await details.getAttribute('open')) === null) await details.locator('summary').click();
}
export async function openTrace(page: Page, capture = false) {
  await traceDetails(page, 'replay');
  await page.locator(capture ? '#replay-capture' : '#replay-open').click();
  await page.locator('#replay-dialog[open]').waitFor();
  assert.equal(await page.locator('#replay-title').evaluate((node) => node === document.activeElement), true);
  await page.keyboard.press('Tab');
  assert.equal(
    await page.locator('#replay-close').evaluate((node) => node === document.activeElement),
    true,
    'Native Tab reaches Close first',
  );
}
export const traceReady = (page: Page) =>
  page.waitForFunction(() => document.getElementById('replay-status')?.textContent?.startsWith('Replay ready.'));
export async function closeTrace(page: Page, launcher = '#replay-open') {
  await page.keyboard.press('Escape');
  await page.locator('#replay-dialog').waitFor({ state: 'detached' });
  assert.equal(await page.locator(launcher).evaluate((node) => node === document.activeElement), true);
}
export async function traceShot(page: Page, name: string) {
  if (!process.env.KINETIC_SCREENSHOT_DIR) return;
  await page.waitForTimeout(350);
  await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-trace-' + name + '.png' });
}
export async function traceCapture(page: Page) {
  await page.locator('#replay-capture-current').click();
  await traceReady(page);
  await page.locator('#replay-canvas').waitFor();
}
