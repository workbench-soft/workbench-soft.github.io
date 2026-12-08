import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import { customShareLink } from '../src/kinetic/custom-share-address.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';

const origin = 'http://127.0.0.1:8787';
const endpoint = origin + '/games/profile/kinetic/custom-shared-read';

export async function openShared(page: Page, code: string) {
  let requests = 0;
  page.on('request', (request) => {
    if (request.url() === endpoint) requests++;
  });
  assert.equal((await page.goto(customShareLink(origin, code)))?.status(), 200);
  await page.waitForFunction(() => !location.hash);
  const open = page.getByRole('button', { name: 'Open shared mission', exact: true });
  await open.and(page.locator(':enabled')).waitFor();
  assert.equal((await page.getByLabel('Mission access link or code').inputValue()) === code, true);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex, nofollow');
  assert.equal(await page.locator('meta[name="referrer"]').getAttribute('content'), 'no-referrer');
  await accessibilitySmoke([page]);
  assert.equal(requests, 0, 'No capability request before explicit opening');
  const response = page.waitForResponse((value) => value.url() === endpoint);
  await open.press('Enter');
  const loaded = await response;
  assert.equal(loaded.status(), 200);
  assert.equal(loaded.request().method(), 'POST');
  assert.equal(await loaded.request().headerValue('cookie'), null, 'Guest read omits authenticated cookies');
  assert.equal(await loaded.request().headerValue('referer'), null);
  await page.getByRole('heading', { name: 'Catch', exact: true }).waitFor();
  await page.waitForFunction(() => document.activeElement?.textContent === 'Catch');
  assert.equal(requests, 1);
  await accessibilitySmoke([page]);
}

export async function buildAndSolve(page: Page) {
  await page.getByLabel('Part type').selectOption('beam');
  await page.getByLabel('Part X (px)').fill('480');
  await page.getByLabel('Part Y (px)').fill('300');
  await page.getByRole('button', { name: 'Add part', exact: true }).press('Enter');
  await page.getByText(/Parts used: 1 \/ 1/).waitFor();
  await page.getByRole('button', { name: 'Test construction', exact: true }).press('Enter');
  await page.getByText(/^Solved locally in \d+ ticks!$/).waitFor();
  await page.getByText('Recovery saved on this device.', { exact: true }).waitFor();
  await accessibilitySmoke([page]);
}

export async function exportedFile(page: Page, name: string) {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name, exact: true }).press('Enter');
  return readFile(await (await pending).path(), 'utf8');
}
