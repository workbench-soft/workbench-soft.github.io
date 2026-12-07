import assert from 'node:assert/strict';
import type { Page } from 'playwright';

// Existing feature acceptance starts with a fresh bare-URL visit. Dismiss the
// welcome through its public keyboard path; all existing scene assertions remain.
export async function dismissFirstVisitTutorial(page: Page) {
  if (!(await page.locator('#tutorial-help').count())) return;
  await page.locator('.starter-mode-grid [data-mode="learn"]').waitFor({ state: 'visible' });
  const original = page.url();
  await page.keyboard.press('Escape');
  await page.locator('.starter-mode-grid').waitFor({ state: 'hidden' });
  // Visibility changes before the queued close event restores keyboard focus.
  await page.waitForFunction(() => document.activeElement?.id === 'tutorial-help');
  assert.equal(page.url(), original, 'Dismissed welcome keeps the current workshop');
  assert.equal(await page.locator('#tutorial-help').evaluate((node) => node === document.activeElement), true);
}
