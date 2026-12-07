import assert from 'node:assert/strict';
import type { Locator } from 'playwright';

export async function campaignMapSmoke(dialog: Locator) {
  const map = dialog.getByRole('navigation', { name: 'Campaign map' });
  const progress = map.getByRole('progressbar', { name: 'Campaign completion' });
  await progress.waitFor();
  assert.equal(await progress.getAttribute('max'), '115');
  const all = map.getByRole('button', { name: 'All chapters', exact: true });
  const first = map.getByRole('button', { name: /^01 Gravity School \d+\/\d+ completed$/ });
  await first.focus();
  await first.press('Space');
  assert.equal(await first.getAttribute('aria-pressed'), 'true');
  assert.equal(await dialog.getByLabel('Chapter', { exact: true }).inputValue(), '1');
  await all.click();
  assert.equal(await all.getAttribute('aria-pressed'), 'true');
  assert.equal(await first.getAttribute('aria-pressed'), 'false');
  assert.equal(await dialog.getByLabel('Chapter', { exact: true }).inputValue(), '');
  await dialog.getByLabel('Chapter', { exact: true }).selectOption('1');
  assert.equal(await first.getAttribute('aria-pressed'), 'true');
  await all.click();
}
