import assert from 'node:assert/strict';
import type { Locator } from 'playwright';
import { campaignDimension } from '../src/kinetic/mission-dimension.ts';
import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../src/shared/machine-curated-campaign.ts';

const CHAPTER =
  /^Chapter (\d\d), (.+)\. (Complete|In progress|Recommended next|Open)\. \d+ of \d+ solved, \d+ of \d+ stars\. · (2D|3D|2D \/ 3D)$/;

export async function campaignMapSmoke(dialog: Locator) {
  const map = dialog.getByRole('navigation', { name: 'Campaign map' });
  const progress = map.getByRole('progressbar', { name: 'Campaign progress' });
  await progress.waitFor();
  assert.equal(await progress.getAttribute('max'), String(CURATED_CAMPAIGN.length));
  const all = map.getByRole('button', { name: 'All chapters', exact: true });
  const first = map.getByRole('button', { name: /^Chapter 01, Gravity School\./ });
  const nodes = await map.locator('.campaign-chapter-node').all();
  assert.equal(nodes.length, CAMPAIGN_CHAPTERS.length);
  for (const [index, button] of nodes.entries()) {
    const match = CHAPTER.exec((await button.locator('.campaign-chapter-label').textContent()) ?? '');
    assert.ok(match, 'chapter label');
    const chapter = CAMPAIGN_CHAPTERS[index]!;
    assert.equal(Number(match[1]), chapter.id);
    assert.equal(match[2], chapter.title);
    const dimension = campaignDimension(CURATED_CAMPAIGN.filter((mission) => mission.chapter === chapter.id));
    assert.equal(match[4], dimension, 'The accessible chapter label includes its actual physics mode');
    assert.equal(await button.locator('[data-space-dimension]').textContent(), dimension);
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
