import assert from 'node:assert/strict';
import type { APIRequestContext, Page } from 'playwright';
import { authoredAt } from '../src/shared/machine-authored.ts';
import { AUTHORED_LEVELS, authoredId } from '../src/shared/machine-authored-public.ts';
import { CURATED_CAMPAIGN } from '../src/shared/machine-curated-campaign.ts';
import { CURATED_SOURCES } from '../src/shared/machine-curated-source.ts';
import { campaignTitle } from '../src/shared/machine-curated-revisions.ts';
import { missionDimension } from '../src/kinetic/mission-dimension.ts';

export async function productionCampaignCatalogue(page: Page) {
  const authored = AUTHORED_LEVELS.map((level, index) => ({ id: authoredId(index), title: level.title }));
  assert.ok(authored.length >= 180, 'W05 appended missions are present in the checked-out release');
  assert.equal(new Set(authored.map((entry) => entry.id)).size, authored.length, 'Authored IDs stay unique');
  assert.deepEqual(
    CURATED_CAMPAIGN.map(({ id, title }) => ({ id, title })),
    CURATED_CAMPAIGN.map(({ id }) => ({ id, title: campaignTitle(authored[-2 - id].title) })),
    'Visible curated missions agree with the authored source; the editor no longer has a level picker',
  );
  await page.locator('#campaign-open').click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await dialog.locator('[data-campaign-series="gravity"]').click();
  await dialog.locator('[data-campaign-path-next]').waitFor();
  await dialog.locator('#campaign-back-to-list').click();
  await dialog.getByRole('button', { name: 'Explore all levels and settings', exact: true }).click();
  await dialog.getByText(CURATED_CAMPAIGN.length + ' missions shown', { exact: true }).waitFor();
  const curated = await dialog.locator('[data-campaign-card]').evaluateAll((cards) =>
    cards.map((card) => ({
      id: Number(card.getAttribute('data-campaign-card')),
      title: card.querySelector('h4')?.firstChild?.textContent?.trim(),
      dimension: card.querySelector('h4 .space-badge')?.getAttribute('data-space-dimension'),
    })),
  );
  assert.ok(CURATED_CAMPAIGN.length >= 100, 'W05 has at least 100 curated missions');
  assert.deepEqual(
    curated,
    CURATED_CAMPAIGN.map(({ id, title }) => ({ id, title, dimension: missionDimension(id) })),
  );
  await page.keyboard.press('Escape');
  return { curated: curated.length, authored: authored.length };
}

export async function productionCampaignHints(request: APIRequestContext, origin: string) {
  const checked: { missionId: number; title: string; hintLength: number }[] = [];
  for (const title of ['Remember a passing visitor', 'Continuous downhill handoff', 'Two stage belt delivery']) {
    const missionId = CURATED_CAMPAIGN.find((mission) => mission.title === title)?.id;
    assert.ok(missionId !== undefined, 'New mission title belongs to the checked-out campaign');
    const level = authoredAt(missionId)?.level;
    const source = CURATED_SOURCES.find((mission) => mission.level === level);
    assert.ok(source, 'New mission belongs to the checked-out curated campaign');
    const response = await request.get(`${origin}/api/kinetic/campaign-hint?mission=${missionId}`, { timeout: 15_000 });
    assert.equal(response.status(), 200);
    assert.equal(response.headers()['cache-control'], 'no-store');
    assert.deepEqual(await response.json(), { missionId, hint: source.metadata.hints[2] });
    checked.push({ missionId, title: source.level.title, hintLength: source.metadata.hints[2].length });
  }
  return checked;
}
