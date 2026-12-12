import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { campaignHintsSmoke } from './kinetic-campaign-hints-smoke.ts';
import { generatedCampaignSmoke } from './kinetic-campaign-generated-smoke.ts';
import { campaignMapSmoke } from './kinetic-campaign-map-smoke.ts';
import {
  campaignFailureEvidence,
  campaignFilterLabels,
  campaignScreenshot,
  openCampaignExplorer,
} from './kinetic-campaign-smoke-support.ts';

const open = async (page: Page) => {
  await page.locator('#campaign-open').click();
  await page.getByRole('dialog').waitFor();
};

async function checkCampaign(a: Page, b: Page, hintRequests: string[]) {
  const title = 'Against gravity';
  await open(a);
  const dialog = a.getByRole('dialog');
  const next = dialog.locator('[data-campaign-path-next]');
  await next.waitFor();
  assert.equal(await dialog.getByRole('tablist').count(), 0, 'Campaign opens directly on the play path');
  assert.equal(await next.isEnabled(), true);
  await campaignFilterLabels(dialog);
  await campaignMapSmoke(dialog);
  await dialog.getByLabel('Search campaign', { exact: true }).fill(title);
  await dialog.getByText('2 missions shown', { exact: true }).waitFor();
  assert.deepEqual(
    await dialog
      .locator('[data-campaign-card]')
      .evaluateAll((cards) => cards.map((card) => Number(card.getAttribute('data-campaign-card')))),
    [-3, -32],
  );
  const original = await a.locator('#level').inputValue();
  a.once('dialog', (prompt) => void prompt.dismiss());
  await dialog.locator('[data-campaign-mission="-3"]').click();
  assert.equal(await a.locator('#level').inputValue(), original, 'Cancelled mission change keeps the shared design');
  assert.equal(await dialog.isVisible(), true, 'Cancelling stays in the campaign');
  a.once('dialog', (prompt) => void prompt.accept());
  await dialog.locator('[data-campaign-mission="-3"]').click();
  await Promise.all(
    [a, b].map((page) =>
      page.waitForFunction(() => document.getElementById('objective-title')?.textContent === 'Against gravity'),
    ),
  );
  await campaignHintsSmoke(a, b, hintRequests);
  await open(a);
  await dialog.locator('[data-campaign-path-completed="-3"]').waitFor();
  await openCampaignExplorer(dialog);
  await dialog.getByLabel('Search campaign', { exact: true }).fill(title);
  await dialog.getByLabel('Completion', { exact: true }).selectOption('solved');
  await dialog.locator('[data-campaign-card="-3"]').waitFor();
  assert.match((await dialog.locator('[data-campaign-card="-3"]').textContent()) ?? '', /Best: 1 part/);
  await dialog.getByRole('tab', { name: 'Generated', exact: true }).click();
  await generatedCampaignSmoke(dialog);
  await dialog.getByRole('tab', { name: 'Custom', exact: true }).click();
  await dialog.getByRole('button', { name: 'Current workshop', exact: true }).waitFor();
  await dialog.getByRole('button', { name: 'Open saved blueprints' }).click();
  await a
    .locator('#blueprint-backups-panel')
    .getByText('Checkpoint · Against gravity · 2 parts', { exact: true })
    .waitFor();
  await open(b);
  const mobile = b.getByRole('dialog');
  await campaignFilterLabels(mobile);
  await mobile.getByLabel('Chapter', { exact: true }).selectOption('2');
  assert.ok((await mobile.locator('[data-campaign-card]').count()) > 0);
  await mobile.getByRole('tab', { name: 'Curated', exact: true }).press('ArrowRight');
  assert.equal(await mobile.getByRole('tab', { name: 'Generated', exact: true }).getAttribute('aria-selected'), 'true');
  await generatedCampaignSmoke(mobile);
  await mobile.getByRole('tab', { name: 'Generated', exact: true }).press('ArrowLeft');
  for (const page of [a, b]) {
    if (page === a) {
      await open(a);
      await page.locator('[data-campaign-path-next]').waitFor();
    }
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.deepEqual(
      results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      [],
    );
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Campaign fits the viewport',
    );
    await campaignScreenshot(page, page === a ? 'desktop' : 'mobile');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#campaign-open').evaluate((node) => node === document.activeElement), true);
  }
  await a.locator('#reset').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
}

export const campaignSmoke = (a: Page, b: Page, hintRequests: string[]) =>
  campaignFailureEvidence(a, b, () => checkCampaign(a, b, hintRequests));
