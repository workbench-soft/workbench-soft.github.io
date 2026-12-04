import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { roomKeyboardTraversal } from './paint-browser-room-focus.mjs';
import { verifyRoomFocusWrap } from './paint-browser-room-focus-wrap.mjs';
import { roomDialogLayout, roomFieldContrast } from './paint-browser-room-layout.mjs';

export async function verifyRoomConsent(page) {
  const share = page.getByRole('button', { name: 'Share', exact: true });
  await share.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Share this project' });
  await dialog.getByText('3, including hidden layers', { exact: true }).waitFor();
  assert.equal(await dialog.getByRole('checkbox').isChecked(), false);
  assert.equal(await dialog.getByRole('button', { name: 'Upload and create' }).isDisabled(), true);
  await dialog.getByLabel('Display name').fill('Test painter');
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Refresh preview' }).click();
  assert.equal(
    await dialog.getByRole('checkbox').isChecked(),
    false,
    'Refreshing the captured revision resets consent',
  );
  assert.deepEqual(
    await page.evaluate(() => window.paintRoomControls.calls().filter(([kind]) => kind === 'create')),
    [],
  );
  await page.setViewportSize({ width: 320, height: 667 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Sharing fits a narrow viewport',
  );
  assert.ok(
    await dialog.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= innerWidth;
    }),
  );
  await roomDialogLayout(page, dialog);
  await roomKeyboardTraversal(page, dialog);
  await verifyRoomFocusWrap(page, dialog);
  await roomFieldContrast(dialog);
  await roomDialogAccessibility(page);
  await page.evaluate(() => window.paintRoomControls.stale());
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Upload and create' }).click();
  await dialog.getByRole('alert').filter({ hasText: 'Refresh the preview' }).waitFor();
  assert.equal(await dialog.getByRole('checkbox').isChecked(), false);
  assert.ok(!(await dialog.innerText()).includes('secret-transport-error'));
  await dialog.getByRole('button', { name: 'Refresh preview' }).click();
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Upload and create' }).click();
  await dialog.waitFor({ state: 'hidden' });
  const manage = page.getByRole('button', { name: 'Manage sharing' });
  await manage.waitFor();
  assert.equal(await manage.evaluate((element) => document.activeElement === element), true);
  const created = await page.evaluate(
    () =>
      window.paintRoomControls
        .calls()
        .filter(([kind]) => kind === 'create')
        .at(-1)[1],
  );
  assert.deepEqual(created, {
    previewId: 'preview-3',
    name: 'Local artwork',
    identity: { name: 'Test painter', color: '#d4a84b' },
    consent: true,
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
}
