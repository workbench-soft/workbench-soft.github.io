import { openPanel } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { campaignId, curatedMission } from '../src/shared/machine-curated-campaign.ts';
import { CAMPAIGN_HINT_PATH } from '../src/kinetic/campaign-hint-client.ts';

export async function campaignHintsSmoke(a: Page, b: Page, requests: string[]) {
  const hints = a.locator('#mission-hint');
  await hints.locator('summary').click();
  assert.equal(await hints.locator('li').count(), 0, 'Construction is hidden before explicit hint actions');
  assert.equal(requests.length, 0, 'Opening hints does not fetch the construction');
  await hints.getByRole('button', { name: 'Reveal concept hint' }).click();
  assert.equal(await hints.locator('li').count(), 1);
  assert.equal(await hints.locator('li').first().textContent(), curatedMission(-3)!.hints[0]);
  await hints.getByRole('button', { name: 'Reveal direction hint' }).click();
  assert.equal(await hints.locator('li').count(), 2);
  assert.equal(requests.length, 0, 'The first two conceptual hints make no construction request');
  const path = '**' + CAMPAIGN_HINT_PATH + '?mission=' + campaignId(-3);
  await a.route(path, (route) => route.fulfill({ status: 503, body: '{}' }), {
    times: 1,
  });
  await hints.getByRole('button', { name: 'Reveal construction hint' }).click();
  await hints.getByRole('button', { name: 'Retry construction hint' }).waitFor();
  assert.equal(await hints.locator('li').count(), 2, 'A failed fetch does not reveal or count the final hint');
  assert.equal(requests.length, 1);
  await hints.getByRole('button', { name: 'Retry construction hint' }).click();
  await hints.locator('li').nth(2).waitFor();
  assert.equal(await hints.locator('li').count(), 3);
  assert.equal(requests.length, 2, 'The final hint is fetched only after explicit reveal and retry');
  await hints.locator('summary').click();
  await a.locator('[data-kind="trampoline"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  await openPanel(a, 'inspector', false);
  const precision = a.locator('#inspector-precision');
  if (!(await precision.evaluate((element) => (element as HTMLDetailsElement).open)))
    await precision.locator(':scope > summary').click();
  const precise = a.locator('#precise-panel > details');
  await precise.waitFor({ state: 'visible' });
  if (!(await precise.evaluate((element) => (element as HTMLDetailsElement).open)))
    await precise.locator('summary').click();
  await a.locator('#precise-x').waitFor({ state: 'visible' });
  await a.locator('#precise-x').fill('480');
  await a.locator('#precise-y').fill('350');
  await a.locator('#precise-angle').fill('0');
  await a.locator('#apply-pose').click();
  await a.waitForFunction(() => document.getElementById('pos-y')?.textContent === '350');
  const summary = a.locator('.campaign-run-summary');
  await summary.locator('summary').click();
  await summary.getByRole('button', { name: 'Save a design checkpoint' }).click();
  await summary.getByText('Checkpoint saved on this device.').waitFor();
  await summary.locator('summary').click();
  await a.locator('#play').click();
  await a.locator('#victory').waitFor();
  await b.locator('#victory').waitFor();
  for (const page of [a, b]) {
    const covered = await page
      .locator('#victory .victory-actions button')
      .last()
      .evaluate((node) => {
        const box = node.getBoundingClientRect();
        return !node.contains(document.elementFromPoint(box.x + box.width / 2, box.bottom - 4));
      });
    assert.equal(covered, false, 'No workbench notice covers a result button');
  }
  await a.locator('#replay-design').click();
  await a.locator('#victory').waitFor({ state: 'hidden' });
  await a.locator('#victory').waitFor();
  await summary.locator('summary').click();
  await summary.getByText('2 recorded attempts · 3 hints used', { exact: true }).waitFor();
  await summary.getByText('Best successful design: 1 placed part.', { exact: true }).waitFor();
  await a.reload();
  await a.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await a.locator('.campaign-run-summary summary').click();
  await a.locator('.campaign-run-summary').getByText('2 recorded attempts · 3 hints used', { exact: true }).waitFor();
  assert.equal(await a.locator('#count').textContent(), '1 / 1', 'Retry and reload retain the blueprint');
  await a.locator('.campaign-run-summary summary').click();
}
