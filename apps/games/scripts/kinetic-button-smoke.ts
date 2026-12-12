import { openFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { watchButtonReceipts } from './kinetic-button-receipt.ts';
import { clearWorkshop, connected, link, place } from './kinetic-pneumatic-smoke.ts';

const signal = (page: Page, value: string) =>
  page.waitForFunction((expected) => document.getElementById('signal-state')?.textContent === expected, value);
async function invite(page: Page, role: 'editor' | 'viewer') {
  await page.getByRole('button', { name: 'Manage invitations' }).click();
  await page.getByLabel('Invitation permission').selectOption(role);
  const issued = page.waitForResponse((response) => response.url().endsWith('/invite'));
  await page.getByRole('button', { name: 'Create invitation' }).click();
  const invitation = await (await issued).json();
  assert.equal(invitation.role, role, 'The server issues the requested invitation role');
  await page.waitForFunction(
    (hash) => document.querySelector<HTMLInputElement>('#private-invitations input[readonly]')?.value.endsWith(hash),
    '#invite=' + invitation.token,
  );
  return page.getByLabel('Invitation link').inputValue();
}

export async function pulseButtonSmoke(a: Page, b: Page) {
  const originals = [a.url(), b.url()];
  const receipts = watchButtonReceipts(a, b);
  try {
    await openPanel(a, 'inspector');
    await openFreeWorkshop(a);
    await clearWorkshop(a);
    const button = await place(a, 'manualButton', 'Pulse button', 100, 80);
    const latch = await place(a, 'toggleLatch', 'Toggle latch', 300, 80);
    const wheel = await place(a, 'switchedWheel', 'Switched motor wheel', 500, 80);
    await link(a, button, latch);
    await link(a, latch, wheel);
    await b.goto(await invite(a, 'editor'));
    await connected(b);
    await selectPart(a, button);
    await selectPart(b, wheel);
    await a.locator('#play').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await signal(b, 'Signal: input low');
    await a.waitForFunction(() => {
      const control = document.getElementById('press-pulse-button') as HTMLButtonElement | null;
      return control && !control.disabled;
    });
    await a.bringToFront();
    const press = a.locator('#press-pulse-button');
    await press.focus();
    assert.equal(await press.evaluate((node) => node === document.activeElement), true, 'The pulse button has focus');
    await press.press('Enter');
    await receipts.receipt(1);
    await signal(b, 'Signal: powered');
    await selectPart(b, button);
    await signal(b, 'Button: LOW · press during Run or Pause');
    await signal(a, 'Button: LOW · press during Run or Pause');
    await a.locator('#pause').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    await selectPart(b, button);
    await b.locator('#press-pulse-button').tap();
    await receipts.receipt(2);
    await b.reload();
    await connected(b);
    assert.equal(await b.locator('#mode').textContent(), 'PAUSED');
    await selectPart(b, button);
    await selectPart(a, wheel);
    await signal(a, 'Signal: powered');
    await b.locator('#play').click();
    await signal(a, 'Signal: input low');
    await signal(b, 'Button: LOW · press during Run or Pause');
    const viewerInvite = await invite(a, 'viewer');
    const room = new URL(a.url()).searchParams.get('room')!;
    // A hash-only navigation would retain the current editor socket and state.
    await b.goto('about:blank');
    await b.context().clearCookies({ name: 'kinetic_member_v1', path: '/games/ws/machine-private/' + room.slice(2) });
    await b.goto(viewerInvite);
    await connected(b);
    await selectPart(b, button);
    assert.equal(await b.locator('#press-pulse-button').isDisabled(), true);
    await a.locator('#reset').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    assert.equal(await b.locator('#press-pulse-button').isDisabled(), true);
  } finally {
    receipts.stop();
    await Promise.all([a.goto(originals[0]), b.goto(originals[1])]);
    await Promise.all([connected(a), connected(b)]);
  }
}
