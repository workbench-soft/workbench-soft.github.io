import assert from 'node:assert/strict';
import type { Locator } from 'playwright';

export async function campaignMapSmoke(dialog: Locator) {
  const map = dialog.getByRole('navigation', { name: 'Campaign map' });
  const progress = map.getByRole('progressbar', { name: 'Campaign completion' });
  await progress.waitFor();
  assert.equal(await progress.getAttribute('max'), '115');
  const all = map.getByRole('button', { name: 'All chapters', exact: true });
  const first = map.locator('button').nth(1);
  await first.click();
  assert.equal(await first.getAttribute('aria-pressed'), 'true');
  assert.equal(await dialog.getByLabel('Chapter', { exact: true }).inputValue(), '1');
  await all.click();
  assert.equal(await dialog.getByLabel('Chapter', { exact: true }).inputValue(), '');
}
