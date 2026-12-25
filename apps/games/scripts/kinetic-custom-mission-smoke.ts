import assert from 'node:assert/strict';
import type { Browser, Locator, Page } from 'playwright';
import { crowdedIn } from './kinetic-crowded-controls.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { historySaved } from './kinetic-history-support.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { HOSTILE, shownAsText } from './kinetic-script-text-smoke.ts';

const TITLE = 'Catch ' + HOSTILE;
const HINT = 'Put the beam under the ball.';

async function placeAt(page: Page, kind: string, x: number, y: number) {
  await openPanel(page, 'library');
  await page.locator(`[data-kind="${kind}"]`).click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
  await historySaved(page);
  if (!(await page.locator('#precise-x').isVisible())) await page.locator('#precise-panel > details > summary').click();
  await page.locator('#precise-x').fill(String(x));
  await page.locator('#precise-y').fill(String(y));
  await page.locator('#apply-pose').click();
  await page.waitForFunction((value) => document.getElementById('pos-y')?.textContent === value, String(y));
  await historySaved(page);
}

async function download(page: Page, button: Locator) {
  const [file] = await Promise.all([page.waitForEvent('download'), button.click()]);
  return { name: file.suggestedFilename(), path: await file.path() };
}

/** The author builds a scene, sets the delivery, checks their own solution and exports the player file. */
async function author(page: Page, origin: string) {
  await page.goto(origin + '/games/kinetic/');
  await page.locator('[data-menu-mode="workshop"]').click();
  await connected(page);
  await placeAt(page, 'ball', 900, 100);
  await placeAt(page, 'beam', 900, 300);
  await page.getByRole('button', { name: 'Create private delivery mission' }).click();
  const dialog = page.getByRole('dialog', { name: 'Private mission draft' });
  await dialog.getByLabel('Mission title').fill(TITLE);
  await dialog.getByLabel('Description', { exact: true }).fill('Stop the falling ball in the zone.');
  await dialog.getByLabel('Optional hint').fill(HINT);
  await dialog.getByLabel('Delivery payload').selectOption({ label: 'Brass ball (900, 100)' });
  await dialog.getByLabel('Destination X (px)').fill('900');
  await dialog.getByLabel('Destination Y (px)').fill('900');
  await dialog.getByRole('button', { name: 'Export player challenge file' }).click();
  await dialog.getByText(/^Reference did not solve/).waitFor();
  await dialog.getByLabel('Destination Y (px)').fill('270');
  await dialog.getByLabel('Part the payload must touch').selectOption({ label: 'Platform' });
  await dialog.getByRole('button', { name: 'Validate reference locally' }).click();
  await dialog.getByText(/^Local reference solved/).waitFor();
  assert.deepEqual(await crowdedIn(dialog.locator('.custom-mission')), [], 'The author form is easy to tap');
  await accessibilitySmoke([page]);
  return download(page, dialog.getByRole('button', { name: 'Export player challenge file' }));
}

/** Another device imports the file, misses once, then solves the mission. */
async function solve(page: Page, origin: string, path: string) {
  await page.goto(origin + '/games/kinetic/');
  await page.locator('[data-menu-mode="challenges"]').click();
  await page.locator('summary', { hasText: 'Your workshops' }).click();
  await page.getByLabel('Open player challenge or saved attempt').setInputFiles(path);
  await shownAsText(page, page.getByRole('heading', { name: TITLE }));
  assert.equal(await page.getByText(HINT).count(), 0, 'The player does not see a hint the author did not share');
  assert.equal(await page.getByText('Locked starting parts').count(), 1);
  await page.getByText('The payload must touch: Platform').waitFor();
  await page.getByLabel('Part X (px)').fill('1200');
  await page.getByLabel('Part Y (px)').fill('300');
  await page.getByRole('button', { name: 'Add part' }).click();
  await page.getByRole('button', { name: 'Test construction' }).click();
  await page.getByText(/^Goal not reached/).waitFor();
  await page.getByRole('button', { name: /^Edit / }).click();
  await page.getByLabel('Part X (px)').fill('900');
  await page.getByRole('button', { name: 'Apply part edit' }).click();
  await page.getByRole('button', { name: 'Test construction' }).click();
  await page.getByText(/^Solved locally/).waitFor();
  if (process.env.KINETIC_SCREENSHOT_DIR)
    await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w12-custom-player.png' });
  assert.deepEqual(await crowdedIn(page.locator('.custom-mission')), [], 'The player form is easy to tap');
  await accessibilitySmoke([page]);
}

export async function customMissionSmoke(browser: Browser, origin: string) {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const file = await author(await desktop.newPage(), origin);
    assert.match(file.name, /^Catch_[\w]+\.player-mission\.json$/, 'The title makes a safe file name');
    await solve(await phone.newPage(), origin, file.path);
    console.log('P04 author, export, import and solve');
  } finally {
    await Promise.all([desktop.close(), phone.close()]);
  }
}
