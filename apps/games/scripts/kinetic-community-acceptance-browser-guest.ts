import assert from 'node:assert/strict';
import type { Locator, Page } from 'playwright';
import { origin } from './kinetic-custom-acceptance-browser-owner.ts';
import { verifyPlayer } from './kinetic-custom-acceptance-browser-guest.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';

export async function openCustomCampaign(page: Page, signedIn = false) {
  await page.bringToFront();
  assert.equal((await page.goto(origin + '/games/kinetic/?resume=1&profiles=1'))?.status(), 200);
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await dismissFirstVisitTutorial(page);
  await page.getByRole('button', { name: 'Campaign map' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Explore all levels and settings', exact: true }).click();
  if (signedIn) {
    await dialog.getByText('Guest profile and device transfer', { exact: true }).press('Enter');
    await dialog.getByText('0 verified profile completions', { exact: true }).waitFor();
  }
  await dialog.getByRole('tab', { name: 'Custom', exact: true }).click();
  return dialog.getByRole('tabpanel', { name: 'Custom' });
}

export async function openCatalog(panel: Locator) {
  const summary = panel.getByText('Community missions', { exact: true });
  await summary.press('Enter');
  return summary.locator('..');
}

export async function refreshCatalog(page: Page, catalog: Locator) {
  const endpoint = origin + '/games/profile/kinetic/community-list';
  const response = page.waitForResponse((value) => value.url() === endpoint);
  await catalog.getByRole('button', { name: 'Refresh community missions' }).and(page.locator(':enabled')).click();
  const result = await response;
  assert.equal(result.status(), 200);
  const headers = await result.request().allHeaders();
  assert.ok(!headers.cookie, 'Public catalog never sends a profile credential');
  assert.equal(await result.headerValue('set-cookie'), null);
}

async function replayNearbySolution(catalog: Locator) {
  const attempt = catalog.getByRole('group', { name: 'Build your attempt' });
  await catalog.getByRole('button', { name: 'Search nearby support positions' }).press('Enter');
  const result = catalog.getByText(/^Nearby solution found at \(504, 300\) in \d+ ticks\./);
  await result.waitFor();
  const ticks = (await result.innerText()).match(/in (\d+) ticks/);
  assert.ok(ticks);
  await attempt.getByText('Platform at (480, 300)').waitFor();
  await attempt.getByRole('button', { name: 'Edit Platform player-0' }).press('Enter');
  await attempt.getByLabel('Part X (px)').fill('504');
  await attempt.getByRole('button', { name: 'Apply part edit' }).press('Enter');
  await attempt.getByText('Platform at (504, 300)').waitFor();
  await catalog.getByRole('button', { name: 'Test construction' }).press('Enter');
  await catalog.getByText(`Solved locally in ${ticks[1]} ticks!`, { exact: true }).waitFor();
}

export async function solveInCommunity(page: Page, catalog: Locator) {
  const play = catalog.getByRole('button', { name: 'Play mission: Browser Catch' });
  await play.waitFor();
  const search = catalog.getByLabel('Search missions');
  await search.fill('nonexistent');
  await catalog.getByText('No missions match these filters.', { exact: true }).waitFor();
  await catalog.getByRole('button', { name: 'Clear filters' }).click();
  await catalog.getByLabel('Maximum mission duration').selectOption('5');
  await catalog.getByText('No missions match these filters.', { exact: true }).waitFor();
  await catalog.getByRole('button', { name: 'Clear filters' }).click();
  await catalog.getByLabel('Sort missions').selectOption('title');
  await accessibilitySmoke([page]);
  const endpoint = origin + '/games/profile/kinetic/community-read';
  const response = page.waitForResponse((value) => value.url() === endpoint);
  await play.press('Enter');
  const result = await response;
  assert.equal(result.status(), 200);
  assert.ok(!(await result.request().allHeaders()).cookie, 'Public read omits credentials');
  assert.equal(await result.headerValue('set-cookie'), null);
  await catalog.getByRole('heading', { name: 'Browser Catch' }).waitFor();
  await verifyPlayer(page, 'community');
  await replayNearbySolution(catalog);
  await catalog.getByRole('button', { name: 'Close player attempt' }).and(page.locator(':enabled')).press('Enter');
  await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Community missions');
}

export async function reportInBrowser(page: Page, catalog: Locator) {
  await catalog.getByText('Report mission', { exact: true }).press('Enter');
  const submit = catalog.getByRole('button', { name: 'Submit report' });
  assert.equal(await submit.isDisabled(), true);
  await catalog.getByLabel('Reason for reporting').selectOption('other');
  const endpoint = origin + '/games/profile/kinetic/community-report';
  const response = page.waitForResponse((value) => value.url() === endpoint);
  await submit.press('Enter');
  assert.equal((await response).status(), 200);
  await catalog.getByText('Report recorded. Mission removed pending review.', { exact: true }).waitFor();
  await catalog.getByText('No approved community missions yet.', { exact: true }).waitFor();
  await accessibilitySmoke([page]);
}
