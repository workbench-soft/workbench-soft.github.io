import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export async function tutorialLibrarySmoke(page: Page) {
  await openPanel(page, 'library');
  const collection = page.getByLabel('Part collection', { exact: true });
  assert.equal(await collection.inputValue(), 'lesson');
  assert.equal(await page.locator('.part[data-kind]:visible').count(), 2);
  await page.getByLabel('Find parts', { exact: true }).fill('no-such-part');
  await page.getByRole('button', { name: /^Show all \d+ parts$/ }).click();
  assert.equal(await collection.inputValue(), 'all');
  assert.equal(await page.getByLabel('Find parts', { exact: true }).inputValue(), '');
  assert.ok((await page.locator('.part[data-kind]:visible').count()) > 2);
  await collection.selectOption('lesson');
  assert.equal(await page.locator('.part[data-kind]:visible').count(), 2);
}
