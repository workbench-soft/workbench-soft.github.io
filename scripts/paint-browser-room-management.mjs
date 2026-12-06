import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { expectRoomFocus, roomConfirmationKeyboard } from './paint-browser-room-focus.mjs';

export async function verifyRoomManagement(page) {
  const manage = page.getByRole('button', { name: 'Manage sharing' });
  await manage.click();
  const dialog = page.getByRole('dialog', { name: 'Manage sharing' });
  await dialog.getByText('No unused invitations.', { exact: true }).waitFor();
  await dialog.getByLabel('Invitation expires after').selectOption('3600');
  await dialog.getByRole('button', { name: 'Create viewer invitation' }).click();
  const invitation = dialog.getByLabel('Viewer invitation link');
  await invitation.waitFor();
  assert.match(
    await invitation.inputValue(),
    /^https:\/\/workbench-soft\.com\/paint\/#room=[a-f0-9]{32}&invite=[a-f0-9]{64}$/,
  );
  assert.deepEqual(await page.evaluate(() => window.paintRoomControls.calls().find(([kind]) => kind === 'invite')), [
    'invite',
    'viewer',
    3600,
  ]);
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value) => {
          window.paintCopiedInvitation = value;
        },
      },
    }),
  );
  await dialog.getByRole('button', { name: 'Copy invitation' }).click();
  await dialog.getByText('Invitation copied.', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.paintCopiedInvitation), await invitation.inputValue());
  await roomConfirmationKeyboard(
    page,
    dialog.getByRole('button', { name: 'Revoke viewer invitation viewer-0' }),
    'Revoke invitation',
  );
  assert.deepEqual(
    await page.evaluate(() => window.paintRoomControls.calls().filter(([kind]) => kind === 'revokeInvite')),
    [],
  );
  await dialog.getByRole('button', { name: 'Revoke invitation', exact: true }).click();
  await invitation.waitFor({ state: 'hidden' });
  await expectRoomFocus(page, dialog.getByRole('button', { name: 'Refresh invitations' }));
  assert.deepEqual(
    await page.evaluate(() => window.paintRoomControls.calls().find(([kind]) => kind === 'revokeInvite')),
    ['revokeInvite', 'viewer-0'],
  );
  const owner = dialog.locator('li').filter({ hasText: 'Owner (you)' });
  assert.equal(
    await owner.getByRole('button').count(),
    0,
    'Owner capability cannot be invited, changed or revoked here',
  );
  await dialog.getByRole('button', { name: 'Make editor-m a viewer' }).click();
  assert.deepEqual(
    await page.evaluate(() => window.paintRoomControls.calls().find(([kind]) => kind === 'updateMember')),
    ['updateMember', 'editor-member', 'viewer'],
  );
  await roomConfirmationKeyboard(
    page,
    dialog.getByRole('button', { name: 'Revoke access for viewer-m' }),
    'Revoke member access',
  );
  assert.deepEqual(
    await page.evaluate(() => window.paintRoomControls.calls().filter(([kind]) => kind === 'revokeMember')),
    [],
  );
  await dialog.getByRole('button', { name: 'Revoke member access' }).click();
  await expectRoomFocus(page, dialog.getByRole('button', { name: 'Make editor-m an editor' }));
  assert.deepEqual(
    await page.evaluate(() => window.paintRoomControls.calls().find(([kind]) => kind === 'revokeMember')),
    ['revokeMember', 'viewer-member'],
  );
  await roomDialogAccessibility(page);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await manage.evaluate((element) => document.activeElement === element), true);
}
