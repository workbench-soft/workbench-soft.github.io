import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function transmissionSmoke(a: Page, b: Page) {
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption('-19');
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent === 'Reverse the rotation');
  const hint = a.locator('#mission-hint');
  await hint.locator('summary').click();
  assert.equal(await hint.evaluate((node) => (node as HTMLDetailsElement).open), true);
  assert.equal(await b.locator('#mission-hint').evaluate((node) => (node as HTMLDetailsElement).open), false);
  assert.equal(await a.locator('#goal-progress').textContent(), '0 / 1 objectives complete');
  await a.locator('[data-kind="gearDrive"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  const driver = await a.locator('#part-picker').inputValue();
  await a.locator('#connect-selected').click();
  await a.locator('#part-picker').selectOption('challenge-receiver');
  await a.locator('#connect-selected').click();
  await b.waitForFunction(() => document.getElementById('transmission-count')?.textContent === '1 / 1');
  await b.locator('#part-picker').selectOption(driver);
  await b.locator('#move-left').click();
  await a.locator('#transmission-warning').waitFor({ state: 'visible' });
  await b.locator('#move-right').click();
  await a.locator('#transmission-warning').waitFor({ state: 'hidden' });
  await a.locator('#play').click();
  await b.locator('#victory').waitFor({ state: 'visible' });
  await a.locator('#victory').waitFor({ state: 'visible' });
  assert.equal(await a.locator('#goal-progress').textContent(), '1 / 1 objectives complete');
  assert.equal(await b.locator('#goal-progress').textContent(), '1 / 1 objectives complete');
  assert.equal(await hint.evaluate((node) => (node as HTMLDetailsElement).open), true);
}
