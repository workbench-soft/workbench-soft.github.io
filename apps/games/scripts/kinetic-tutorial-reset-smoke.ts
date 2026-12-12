import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';

export async function tutorialResetSmoke(page: Page, origin: string) {
  const original = page.url();
  await page.locator('#tutorial-help').click();
  const reset = page.getByRole('button', { name: 'Reset tutorial', exact: true });
  await reset.waitFor({ state: 'visible' });
  await reset.click();
  await page.getByText('Tutorial reset. Start guided practice again. Your workshops are unchanged.').waitFor();
  assert.equal(page.url(), original);
  assert.equal(await page.locator('#tutorial-resume').count(), 0);
  assert.equal(
    await page.evaluate(
      () =>
        localStorage.getItem('kinetic-tutorial-v1') === null && sessionStorage.getItem('kinetic-tutorial-v1') === null,
    ),
    true,
  );
  await page.reload();
  await connected(page);
  assert.equal(await page.locator('.tutorial-dialog[open]').count(), 0, 'Explicit room link skips the welcome');
  await page.goto(origin + '/games/kinetic/');
  await page.locator('.menu-mode').first().waitFor();
  assert.equal(await page.locator('canvas, .tutorial-dialog').count(), 0);
  await page.goto(origin + '/games/kinetic/?resume=1');
  await page.locator('.starter-mode-grid [data-mode="learn"]').waitFor({ state: 'visible' });
  await page.keyboard.press('Escape');
  await page.locator('.starter-mode-grid').waitFor({ state: 'hidden' });
}
