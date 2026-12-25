import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { crowdedIn } from './kinetic-crowded-controls.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { connected } from './kinetic-smoke-helpers.ts';

const GONE = 'The owner deleted this room.';

const post = (page: Page, path: string, data = {}) =>
  page.evaluate(
    async ([url, body]) => {
      const response = await fetch(url, { method: 'POST', body });
      return { status: response.status, data: await response.json().catch(() => null) };
    },
    [path, JSON.stringify(data)] as const,
  );

/** PRG04: the owner deletes a private room by keyboard; the guest is told, and the link stays dead. */
export async function roomDeleteSmoke(browser: Browser, origin: string) {
  const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
  const contexts = [await browser.newContext(phone), await browser.newContext(phone)];
  try {
    const [owner, guest] = await Promise.all(contexts.map((context) => context.newPage()));
    await owner.goto(origin + '/games/kinetic/');
    await owner.locator('[data-menu-mode="workshop"]').click();
    await connected(owner);
    const room = new URL(owner.url()).searchParams.get('room')!;
    const path = '/games/ws/machine-private/' + room.slice(2);
    const invite = await post(owner, path + '/invite', { role: 'editor' });
    const link = new URL(owner.url());
    link.hash = 'invite=' + invite.data.token;
    await guest.goto(link.href);
    await connected(guest);
    await openPanel(guest, 'inspector');
    assert.equal(
      await guest.getByRole('button', { name: 'Delete this room', includeHidden: true }).count(),
      0,
      'Only the owner can delete',
    );
    assert.equal((await post(guest, path + '/delete')).status, 403);
    await openPanel(owner, 'inspector');
    await owner.locator('#private-invitations > summary').click();
    await owner.getByRole('button', { name: 'Delete this room' }).focus();
    await owner.keyboard.press('Enter');
    const keep = owner.getByRole('button', { name: 'Keep the room' });
    await keep.waitFor();
    assert.equal(await keep.evaluate((node) => node === document.activeElement), true, 'Enter twice keeps the room');
    assert.deepEqual(await crowdedIn(owner.locator('.room-delete')), [], 'The confirmation is easy to tap');
    await accessibilitySmoke([owner]);
    await owner.getByRole('button', { name: 'Delete for everyone' }).focus();
    await owner.keyboard.press('Enter');
    await owner.locator('[data-menu-mode="workshop"]').waitFor();
    assert.equal(await owner.locator('.menu-continue').count(), 0, 'Continue does not offer the deleted room');
    await guest.getByText(GONE).first().waitFor();
    await guest.reload();
    await guest.getByText(GONE).first().waitFor();
    for (const page of [owner, guest]) assert.equal((await post(page, path + '/membership')).status, 410);
    console.log('PRG04 owner deletes a private room');
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
}
