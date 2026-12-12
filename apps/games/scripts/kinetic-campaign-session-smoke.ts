import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { CAMPAIGN_SERIES, type CampaignSeriesId } from '../src/shared/machine-campaign-series.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';

const room = (page: Page) => new URL(page.url()).searchParams.get('room');
const saved = (page: Page) => page.locator('#save-status[data-status="saved"]').waitFor();

async function start(page: Page, id: CampaignSeriesId, expected?: string) {
  const before = room(page);
  const first = CAMPAIGN_SERIES.find((series) => series.id === id)!.missions[0]!;
  await saved(page);
  await page.locator('#campaign-open').click();
  const dialog = page.locator('.campaign-dialog');
  await dialog.locator('[data-campaign-series="' + id + '"]').click();
  await dialog.locator('[data-campaign-path-next="' + first.id + '"]').click();
  await page.waitForURL((url) => {
    const next = url.searchParams.get('room');
    return !!next && next.startsWith('p-') && next !== before && (!expected || next === expected);
  });
  await connected(page);
  await page.waitForFunction((title) => document.getElementById('objective-title')?.textContent === title, first.title);
  await saved(page);
  return room(page)!;
}

export async function campaignSessionSmoke(browser: Browser, origin: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin + '/games/kinetic/?new=1');
    await connected(page);
    await dismissFirstVisitTutorial(page);
    const gravity = await start(page, 'gravity');
    await openPanel(page, 'library');
    await page.locator('[data-kind="ramp"]').click();
    await openPanel(page, 'inspector');
    await page.locator('#place-center').click();
    await page.waitForFunction(() => document.getElementById('count')?.textContent?.startsWith('1 /'));
    await saved(page);
    const count = await page.locator('#count').textContent();
    const logic = await start(page, 'logic');
    assert.notEqual(logic, gravity, 'Each campaign has an independent workshop');
    assert.match((await page.locator('#count').textContent()) ?? '', /^0 \/ /);
    await start(page, 'gravity', gravity);
    assert.equal(await page.locator('#count').textContent(), count, 'Switching preserves the unfinished design');
    await page.reload();
    await connected(page);
    assert.equal(room(page), gravity);
    assert.equal(await page.locator('#count').textContent(), count, 'Reload retains the campaign design');
    assert.deepEqual(errors, []);
    console.log('KINETIC_CAMPAIGN_SESSION independent rooms, resume and reload passed');
  } finally {
    await context.close();
  }
}
