import assert from 'node:assert/strict';
import type { Page, WebSocket } from 'playwright';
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
  let revision = 0;
  const observe = (socket: WebSocket) =>
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(String(payload));
      if (message.t === 'state' && typeof message.switchRevision === 'number') revision = message.switchRevision;
    });
  async function receipt(expected: number) {
    const end = Date.now() + 15000;
    const committed = () => revision >= expected;
    while (!committed() && Date.now() < end) await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(revision, expected, 'The press is committed to the authoritative journal');
  }
  b.on('websocket', observe);
  try {
    await a.getByRole('button', { name: 'New private workshop' }).click();
    await a.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
    await connected(a);
    a.once('dialog', (dialog) => void dialog.accept());
    await a.locator('#level').selectOption('-1');
    await clearWorkshop(a);
    const button = await place(a, 'manualButton', 'Pulse button', 100, 80);
    const latch = await place(a, 'toggleLatch', 'Toggle latch', 300, 80);
    const wheel = await place(a, 'switchedWheel', 'Switched motor wheel', 500, 80);
    await link(a, button, latch);
    await link(a, latch, wheel);
    await b.goto(await invite(a, 'editor'));
    await connected(b);
    await a.locator('#part-picker').selectOption(button);
    await b.locator('#part-picker').selectOption(wheel);
    await a.locator('#play').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await signal(b, 'Signal: input low');
    await a.waitForFunction(() => {
      const control = document.getElementById('press-pulse-button') as HTMLButtonElement | null;
      return control && !control.disabled;
    });
    await a.locator('#press-pulse-button').press('Enter');
    await receipt(1);
    await signal(b, 'Signal: powered');
    await b.locator('#part-picker').selectOption(button);
    await signal(b, 'Button: LOW · press during Run or Pause');
    await signal(a, 'Button: LOW · press during Run or Pause');
    await a.locator('#pause').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    await b.locator('#part-picker').selectOption(button);
    await b.locator('#press-pulse-button').tap();
    await receipt(2);
    await b.reload();
    await connected(b);
    assert.equal(await b.locator('#mode').textContent(), 'PAUSED');
    await b.locator('#part-picker').selectOption(button);
    await a.locator('#part-picker').selectOption(wheel);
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
    await b.locator('#part-picker').selectOption(button);
    assert.equal(await b.locator('#press-pulse-button').isDisabled(), true);
    await a.locator('#reset').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    assert.equal(await b.locator('#press-pulse-button').isDisabled(), true);
  } finally {
    b.off('websocket', observe);
    await Promise.all([a.goto(originals[0]), b.goto(originals[1])]);
    await Promise.all([connected(a), connected(b)]);
  }
}
