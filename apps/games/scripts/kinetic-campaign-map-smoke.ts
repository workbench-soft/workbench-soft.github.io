import assert from 'node:assert/strict';
import type { Locator } from 'playwright';

const CHAPTER =
  /^Chapter (\d\d), (.+)\. (Complete|In progress|Recommended next|Open)\. \d+ of \d+ solved, \d+ of \d+ stars\.$/;

export async function campaignMapSmoke(dialog: Locator) {
  const map = dialog.getByRole('navigation', { name: 'Campaign map' });
  const progress = map.getByRole('progressbar', { name: 'Campaign progress' });
  await progress.waitFor();
  assert.equal(await progress.getAttribute('max'), '115');
  const all = map.getByRole('button', { name: 'All chapters', exact: true });
  const first = map.getByRole('button', { name: /^Chapter 01, Gravity School\./ });
  const nodes = await map.locator('.campaign-chapter-node').all();
  assert.equal(nodes.length, 10);
  for (const button of nodes) {
    const match = CHAPTER.exec((await button.locator('.campaign-chapter-label').textContent()) ?? '');
    assert.ok(match, 'chapter label');
    assert.ok((await button.textContent())!.includes(match[2]!), 'visible chapter title');
    assert.equal(await button.locator('svg.chapter-art').count(), 1);
  }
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
