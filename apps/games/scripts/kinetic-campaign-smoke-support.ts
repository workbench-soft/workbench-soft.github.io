import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Locator, Page } from 'playwright';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

export async function openCampaignExplorer(dialog: Locator) {
  const toggle = dialog.getByRole('button', { name: 'Explore all levels and settings', exact: true });
  await toggle.click();
}

export async function campaignFilterLabels(dialog: Locator) {
  await openCampaignExplorer(dialog);
  for (const name of ['Search campaign', 'Chapter', 'Completion', 'Difficulty', 'Mechanism concept']) {
    const control = dialog.getByLabel(name, { exact: true });
    await control.waitFor();
    assert.equal(await control.count(), 1, name + ' has one explicitly labelled control');
  }
}

export function campaignScreenshot(page: Page, name: string) {
  return page.screenshot({
    path: join(process.env.KINETIC_SCREENSHOT_DIR ?? tmpdir(), 'kinetic-campaign-' + name + '.png'),
    timeout: 5000,
  });
}

export async function campaignFailureEvidence(a: Page, b: Page, check: () => Promise<void>) {
  try {
    await check();
  } catch (error) {
    await Promise.allSettled([campaignScreenshot(a, 'failure-desktop'), campaignScreenshot(b, 'failure-mobile')]);
    throw error;
  }
}

export async function selectGravityCampaign(dialog: Locator) {
  await dialog.locator('[data-campaign-series="gravity"]').click();
  const next = dialog.locator('[data-campaign-path-next]');
  await next.waitFor();
  assert.equal(await dialog.getByRole('tablist').count(), 0, 'Campaign opens without filters');
  assert.equal(await next.isEnabled(), true);
}

export async function checkpointNavigationSmoke(page: Page) {
  await page
    .locator('#blueprint-backups-panel')
    .getByText('Checkpoint · Against gravity · 2 parts', { exact: true })
    .waitFor();
  const selector = '#blueprint-backups-panel > details > summary';
  await paint(page);
  assert.equal(await page.locator(selector).evaluate((node) => node === document.activeElement), true);
  await accessibleTarget(page, selector, 44);
}
