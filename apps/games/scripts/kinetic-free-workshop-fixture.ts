import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { privateRoom, roomEndpoint, roomLink } from '../src/kinetic/room-address.ts';
import { connected } from './kinetic-smoke-helpers.ts';

export const workshopSocket = /\/games\/ws\/machine(?:-private)?\/[^/?]+(?:\?.*)?$/;

// Free Workshop is entered from Home. The resulting private room requires an invitation for each fresh peer.
export async function openFreeWorkshop(page: Page, base = page.url()) {
  const menu = new URL('/games/kinetic/', base);
  assert.equal((await page.goto(menu.href))?.status(), 200);
  await page.locator('[data-menu-mode="workshop"]').click();
  await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
  await connected(page);
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await page.locator('#objective').waitFor({ state: 'detached' });
}

// Same-room mission transitions are intentionally absent from the focused menu layout.
// Exercise the supported direct-room editor for tests of native level-change receipts,
// undo/redo invalidation and delayed Paste cancellation; retain the private room and
// normal invitation/authorization flow. The default helper still tests focused workshops.
export async function openMissionTransitionWorkshop(page: Page, base = page.url()) {
  await openFreeWorkshop(page, base);
  const url = new URL(page.url());
  url.searchParams.delete('layout');
  assert.equal((await page.goto(url.href))?.status(), 200);
  await connected(page);
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await page.locator('#level').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#level').inputValue(), '-1');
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
