import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { place, waitForPhase } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export async function mechanicalCatalogueSmoke(page: Page) {
  page.once('dialog', (dialog) => void dialog.accept());
  await page.locator('#level').selectOption({ label: 'One-way shelf workshop' });
  await page.waitForFunction(
    () => document.getElementById('objective-title')?.textContent === 'One-way shelf workshop',
  );
  await openPanel(page, 'library');
  const tile = page.locator('[data-kind="oneWayShelf"]');
  await tile.waitFor({ state: 'visible' });
  assert.equal(await tile.locator('svg').isVisible(), true);

  await place(page, 'oneWayShelf', 'One-way shelf', 480, 300);
  await page.locator('#play').click();
  await page.locator('#victory').waitFor({ state: 'visible' });
  await page.locator('#reset').click();
  await waitForPhase(page, 'EDIT');
  await page.locator('#part-picker option').filter({ hasText: 'One-way shelf' }).waitFor({ state: 'attached' });
}
