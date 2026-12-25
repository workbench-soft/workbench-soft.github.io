import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { privateRoom, roomEndpoint, roomLink } from '../src/kinetic/room-address.ts';
import { connected } from './kinetic-smoke-helpers.ts';

export const workshopSocket = /\/games\/ws\/machine(?:-private)?\/[^/?]+(?:\?.*)?$/;

// A browser that already holds the page may ask whether it changed. WebKit then reports the answer, 304.
async function openPage(page: Page, href: string) {
  const status = (await page.goto(href))?.status();
  assert.ok(status === 200 || status === 304, `${href} answered ${status}`);
}

// Free Workshop is entered from Home. The resulting private room requires an invitation for each fresh peer.
export async function openFreeWorkshop(page: Page, base = page.url()) {
  const menu = new URL('/games/kinetic/', base);
  await openPage(page, menu.href);
  await page.locator('[data-menu-mode="workshop"]').click();
  await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
  await connected(page);
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await page.locator('#objective').waitFor({ state: 'detached' });
}

// Legacy direct-room layout still supports campaign testing, not an editor level picker.
// Keep the original private room and normal invitation/authorization flow.
export async function openMissionTransitionWorkshop(page: Page, base = page.url()) {
  await openFreeWorkshop(page, base);
  const url = new URL(page.url());
  url.searchParams.delete('layout');
  await openPage(page, url.href);
  await connected(page);
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await page.locator('#current-mission').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#level, #free-workshop').count(), 0);
}

export async function joinFreeWorkshop(owner: Page, peer: Page) {
  const url = new URL(owner.url());
  const room = url.searchParams.get('room');
  assert.ok(room && privateRoom(room), 'The editor invitation targets a private workshop');
  const response = await owner.request.post(new URL(roomEndpoint(room) + '/invite', url).href, {
    headers: { Origin: url.origin },
    data: { role: 'editor' },
  });
  assert.equal(response.status(), 201, 'The workshop owner can issue an editor invitation');
  const invite = await response.json();
  assert.equal(invite.role, 'editor');
  assert.match(invite.token, /^[a-f0-9]{64}$/);
  assert.equal((await peer.goto(roomLink(url, room, invite.token).href))?.status(), 200);
  await connected(peer);
}
