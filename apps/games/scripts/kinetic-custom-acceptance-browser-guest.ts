import assert from 'node:assert/strict';
import type { Page, Request } from 'playwright';
import { customShareCode } from '../src/kinetic/custom-share-address.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { origin } from './kinetic-custom-acceptance-browser-owner.ts';

export async function openSharedInBrowser(page: Page, link: string, expected = 200) {
  assert.ok(customShareCode(link, origin), 'Only an isolated capability link is allowed');
  const endpoint = origin + '/games/profile/kinetic/custom-shared-read';
  let requests = 0;
  const onRequest = (request: Request) => {
    if (request.url() === endpoint) requests++;
  };
  page.on('request', onRequest);
  assert.equal((await page.goto(link))?.status(), 200);
  await page.getByLabel('Mission access link or code').waitFor();
  await page.waitForFunction(() => !location.hash);
  const open = page.getByRole('button', { name: 'Open shared mission' });
  await open.and(page.locator(':enabled')).waitFor();
  await accessibilitySmoke([page]);
  assert.equal(requests, 0, 'Explicit activation precedes the share request');
  const response = page.waitForResponse((value) => value.url() === endpoint);
  await open.press('Enter');
  const read = await response;
  page.off('request', onRequest);
  assert.equal(requests, 1, 'One request per explicit activation');
  assert.equal(read.status(), expected, 'Shared browser access status');
  const headers = await read.request().allHeaders();
  assert.ok(!headers.cookie, 'Guest share does not send credentials');
  assert.ok(!headers.referer, 'Share access omits referrer');
  assert.equal(await read.headerValue('set-cookie'), null);
  assert.equal(await page.evaluate(() => location.hash), '', 'Capability removed from the address bar');
  if (expected === 404) {
    await page.getByText('Mission or sharing is unavailable. The link may have expired.', { exact: true }).waitFor();
    return;
  }
  await page.getByRole('heading', { name: 'Browser Catch', exact: true }).waitFor();
  assert.equal(await page.getByText('Private hint', { exact: true }).count(), 0);
}

export async function verifyViewer(page: Page) {
  await page.getByText('Viewer access · Read-only mission', { exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Add part' }).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Test construction' }).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Create private remix draft' }).count(), 0);
  const box = await page.getByText('Locked starting parts', { exact: true }).boundingBox();
  assert.ok(box && box.height >= 44, 'Shared mission disclosure target');
  await accessibilitySmoke([page]);
}

async function placeBeam(page: Page) {
  await page.getByLabel('Part type').selectOption('beam');
  await page.getByLabel('Part X (px)').fill('480');
  await page.getByLabel('Part Y (px)').fill('300');
  await page.getByRole('button', { name: 'Add part' }).press('Enter');
  await page.getByText(/Parts used: 1 \/ 1\./).waitFor();
  await page.getByText('Recovery saved on this device.', { exact: true }).waitFor();
}

export async function verifyPlayer(page: Page) {
  assert.equal(await page.getByRole('button', { name: 'Create private remix draft' }).count(), 0);
  await placeBeam(page);
  await page.getByRole('button', { name: 'Test construction' }).press('Enter');
  await page.getByText(/^Solved locally in \d+ ticks!$/).waitFor();
  await accessibilitySmoke([page]);
}

export async function verifyEditor(page: Page, revisionId: string) {
  const remix = page.getByRole('button', { name: 'Create private remix draft' });
  await remix.waitFor();
  assert.equal(await remix.isDisabled(), true);
  await placeBeam(page);
  await remix.and(page.locator(':enabled')).press('Enter');
  await page.getByRole('heading', { name: 'Private mission draft' }).waitFor();
  await page.getByText('Remix source revision: ' + revisionId, { exact: true }).waitFor();
  assert.equal(await page.getByLabel('Optional hint').inputValue(), '');
  await accessibilitySmoke([page]);
}
