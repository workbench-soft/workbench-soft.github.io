import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { roomKeyboardTraversal, expectRoomFocus } from './paint-browser-room-focus.mjs';
import { roomDialogLayout } from './paint-browser-room-layout.mjs';

export async function verifyV3GenerationManagement(page) {
  await page.evaluate(() => {
    window.paintGenerations.resetRetained();
    window.paintGenerations.change({
      mode: 'shared',
      busy: false,
      role: 'viewer',
      documentVersion: 3,
      epoch: 4,
      error: null,
      canReadGenerations: false,
      canCheckpoint: false,
      canReplaceGeneration: false,
    });
  });
  const trigger = page.getByRole('button', { name: 'Project versions' });
  assert.equal(await trigger.count(), 0);
  await page.evaluate(() => window.paintGenerations.change({ canReadGenerations: true }));
  await page.setViewportSize({ width: 320, height: 667 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Shared project versions' });
  await dialog.getByRole('heading', { name: 'Version 3: Before resize' }).waitFor();
  for (const name of [
    'Save a checkpoint',
    'Restore this version',
    'Delete server recovery copy',
    'Open previous version for export',
  ])
    assert.equal(await dialog.getByRole('button', { name, exact: true }).count(), 0);
  await roomDialogLayout(page, dialog);
  await roomKeyboardTraversal(page, dialog);
  await roomDialogAccessibility(page);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await expectRoomFocus(page, trigger);
  await page.evaluate(() => window.paintGenerations.change({ role: 'editor', canReplaceGeneration: true }));
  await trigger.click();
  await dialog.getByRole('button', { name: 'Restore this version', exact: true }).click();
  await roomDialogAccessibility(page);
  const before = await page.evaluate(() => window.paintGenerations.calls().length);
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  assert.equal(await page.evaluate(() => window.paintGenerations.calls().length), before);
  await dialog.getByRole('button', { name: 'Restore this version', exact: true }).click();
  await dialog.getByRole('button', { name: 'Refresh previous version' }).click();
  await dialog.getByRole('button', { name: 'Restore this version', exact: true }).waitFor();
  assert.equal(await dialog.getByRole('button', { name: 'Replace shared artwork' }).count(), 0);
  await dialog.getByRole('button', { name: 'Restore this version', exact: true }).click();
  await dialog.getByRole('button', { name: 'Replace shared artwork' }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(await page.evaluate(() => window.paintGenerations.calls().at(-1)), [
    'restoreGeneration',
    3,
    { epoch: 3, revision: 8, currentEpoch: 4, currentRevision: 10 },
  ]);
  await page.evaluate(() =>
    window.paintGenerations.change({
      documentVersion: 3,
      role: 'owner',
      canReadGenerations: true,
      canReplaceGeneration: false,
      canCheckpoint: false,
    }),
  );
  await trigger.click();
  const retire = dialog.getByRole('button', { name: 'Delete server recovery copy', exact: true });
  await retire.waitFor();
  assert.equal(await retire.isDisabled(), true);
  await page.evaluate(() => window.paintGenerations.change({ canReplaceGeneration: true, canCheckpoint: true }));
  await retire.click();
  await dialog.getByRole('button', { name: 'Permanently delete this server copy' }).click();
  await dialog.getByText('No previous server version is available.', { exact: true }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.paintGenerations.calls().at(-1)), [
    'retireGeneration',
    4,
    { epoch: 4, revision: 8, currentEpoch: 5, currentRevision: 10 },
  ]);
  await roomDialogAccessibility(page);
  await expectRoomFocus(page, dialog.getByRole('button', { name: 'Refresh previous version' }));
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1280, height: 900 });
}
