import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { expectRoomFocus, roomConfirmationKeyboard } from './paint-browser-room-focus.mjs';

export async function verifyRoomRecovery(page) {
  await page.evaluate(() => window.paintRoomControls.local());
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const recovery = page.getByRole('dialog', { name: 'Saved shared projects' });
  const rejected = recovery.locator('li').filter({ hasText: 'Rejected artwork' });
  await rejected.waitFor();
  assert.equal(await rejected.getByRole('button', { name: /Reconnect/ }).count(), 0);
  const offline = recovery.locator('li').filter({ hasText: 'Offline artwork' });
  assert.equal(await offline.getByRole('button', { name: 'Reconnect and retry changes' }).count(), 1);
  await roomConfirmationKeyboard(
    page,
    offline.getByRole('button', { name: 'Forget local shared project' }),
    'Delete local copy and pending changes',
  );
  assert.deepEqual(
    await page.evaluate(() => window.paintRoomControls.calls().filter(([kind]) => kind === 'forget')),
    [],
  );
  await offline.getByRole('button', { name: 'Delete local copy and pending changes' }).click();
  await offline.waitFor({ state: 'hidden' });
  await expectRoomFocus(page, rejected.getByRole('button', { name: 'Open cached copy for export' }));
  assert.deepEqual(await page.evaluate(() => window.paintRoomControls.calls().find(([kind]) => kind === 'forget')), [
    'forget',
    'offline',
  ]);
  await roomDialogAccessibility(page);
  await rejected.getByRole('button', { name: 'Open cached copy for export' }).click();
  await recovery.waitFor({ state: 'hidden' });
  assert.deepEqual(await page.evaluate(() => window.paintRoomControls.calls().find(([kind]) => kind === 'recover')), [
    'recover',
    'rejected',
  ]);
  assert.deepEqual(
    await page.evaluate(() => window.paintRoomControls.calls().filter(([kind]) => kind === 'resume')),
    [],
  );
  assert.equal(await page.locator('#stage').evaluate((element) => document.activeElement === element), true);
  await page.evaluate(() => window.paintRoomControls.local());
  const join = page.getByRole('button', { name: 'Join', exact: true });
  await join.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Join a shared project' });
  await dialog.getByLabel('Invitation link').fill('invalid');
  await dialog.getByLabel('Display name').fill('Viewer');
  await dialog.getByRole('button', { name: 'Join project' }).click();
  await dialog.getByRole('alert').filter({ hasText: 'invalid, expired or already used' }).waitFor();
  assert.ok(!(await dialog.innerText()).includes('secret-transport-error'));
  await roomDialogAccessibility(page);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await join.evaluate((element) => document.activeElement === element), true);
}
