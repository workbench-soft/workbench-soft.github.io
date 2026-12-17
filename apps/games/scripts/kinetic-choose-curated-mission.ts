import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { CURATED_CAMPAIGN } from '../src/shared/machine-curated-campaign.ts';

/** Exercise supported curated mission selection, not the removed editor level picker. */
export async function chooseCuratedMission(page: Page, level: number) {
  const mission = CURATED_CAMPAIGN.find((entry) => entry.id === level);
  assert.ok(mission, 'The fixture must be a curated mission');
  const dialog = page.locator('dialog.campaign-dialog');
  if (!(await dialog.isVisible())) await page.locator('#campaign-open').click();
  const search = dialog.getByLabel('Search campaign', { exact: true });
  if (!(await search.isVisible()))
    await dialog.getByRole('button', { name: 'Explore all levels and settings', exact: true }).click();
  await search.fill(mission.title);
  await dialog.locator('[data-campaign-mission="' + level + '"]').click();
}
