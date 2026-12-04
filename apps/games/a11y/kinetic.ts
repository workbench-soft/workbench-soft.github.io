import { expect } from 'vitest';
import type { Page } from 'playwright';
import { openPanel, closePanels } from '../scripts/kinetic-panel-smoke-support.ts';
export { openPanel, closePanels };

export async function connected(page: Page) {
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
}
export async function dismissWelcome(page: Page) {
  await page.locator('#tutorial-start').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#tutorial-start').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement?.id === 'tutorial-help');
}
export async function assertNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
