import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { watchRun } from './kinetic-run-observer.ts';
import { lastPlayerRecovery } from './kinetic-private-recovery-smoke.ts';

const connected = (page: Page) =>
  page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');

export async function privateUiSmoke(page: Page) {
  const original = page.url();
  const ownerWatch = watchRun(page);
  await openPanel(page, 'inspector');
  await page.getByRole('button', { name: 'New private workshop' }).click();
  await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
  await connected(page);
  await openPanel(page, 'library');
  await page.locator('[data-kind="hamster"]').click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
  await page.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  const part = await page.locator('#part-picker').inputValue();
  await openPanel(page, 'inspector');
  await page.getByRole('button', { name: 'Manage invitations' }).click();
  await page.getByLabel('Invitation permission').selectOption('viewer');
  await page.getByRole('button', { name: 'Create invitation' }).click();
  const linkInput = page.getByLabel('Invitation link');
  await linkInput.waitFor();
  const link = await linkInput.inputValue();
  assert.ok(new URL(link).hash.startsWith('#invite='));
  const context = await page.context().browser()!.newContext();
  try {
    const guest = await context.newPage();
    const guestWatch = watchRun(guest);
    await guest.goto(link);
    await connected(guest);
    await openPanel(guest, 'inspector');
    assert.equal(new URL(guest.url()).hash, '');
    assert.equal(await guest.getByRole('button', { name: 'Manage invitations' }).isDisabled(), true);
    await selectPart(guest, part);
    for (const id of ['place-center', 'move-right', 'rotate-left', 'duplicate', 'delete', 'link', 'connect-selected']) {
      assert.equal(await guest.locator('#' + id).isDisabled(), true, id);
    }
    for (const id of ['play', 'pause', 'reset', 'apply-pose']) {
      assert.equal(await guest.locator('#' + id).isDisabled(), true, id);
    }
    assert.equal(await guest.locator('#mission-jump button[type="submit"]').isDisabled(), true);
    for (const id of ['history-undo', 'history-redo', 'inspector-history-undo', 'inspector-history-redo'])
      assert.equal(await guest.locator('#' + id).isDisabled(), true, id);
    assert.equal(await guest.locator('#paste-selection').isDisabled(), true, 'Viewer cannot paste a fragment');
    assert.equal(await guest.locator('#mode').textContent(), 'EDIT');
    await page.locator('#play').click();
    await guest.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await page.locator('#pause').click();
    await guest.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    assert.equal(await guest.locator('#play').isDisabled(), true);
    await lastPlayerRecovery(page, guest, ownerWatch, guestWatch);
    await page.locator('#reset').click();
    await guest.reload();
    await connected(guest);
    await openPanel(page, 'inspector');
    await page.getByRole('button', { name: 'Manage invitations' }).click();
    await page.getByRole('button', { name: 'Refresh participants' }).click();
    const revoke = page.getByRole('button', { name: /^Revoke access for / });
    await revoke.click();
    await page.getByRole('button', { name: 'Confirm revoke' }).click();
    await page.getByText('Access revoked.', { exact: true }).waitFor();
    await guest.waitForFunction(() => document.getElementById('status')?.textContent === 'Membership unavailable');
  } finally {
    await context.close();
    await page.goto(original);
    await connected(page);
  }
}
