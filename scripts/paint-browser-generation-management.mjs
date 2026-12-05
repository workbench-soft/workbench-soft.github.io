import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { expectRoomFocus } from './paint-browser-room-focus.mjs';

export async function verifyGenerationManagement(page) {
  await page.evaluate(() =>
    window.paintGenerations.change({ role: 'owner', canCheckpoint: true, canReplaceGeneration: true }),
  );
  await page.getByRole('button', { name: 'Project versions' }).click();
  const dialog = page.getByRole('dialog', { name: 'Shared project versions' });
  await dialog.getByRole('button', { name: 'Save a checkpoint', exact: true }).click();
  assert.equal(
    await page.evaluate(() => window.paintGenerations.calls().filter(([name]) => name === 'checkpoint').length),
    0,
  );
  await dialog.getByRole('button', { name: 'Save checkpoint and reset undo history' }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(
    await page.evaluate(() => window.paintGenerations.calls().filter(([name]) => name === 'checkpoint').length),
    1,
  );
  await page.getByRole('button', { name: 'Project versions' }).click();
  await dialog.getByRole('heading', { name: 'Version 2: Before resize' }).waitFor();
  await page.evaluate(() => window.paintGenerations.change({ role: 'editor', canReplaceGeneration: true }));
  assert.equal(await dialog.getByRole('button', { name: 'Save a checkpoint', exact: true }).count(), 0);
  assert.equal(await dialog.getByRole('button', { name: 'Delete server recovery copy', exact: true }).count(), 0);
  await dialog.getByRole('button', { name: 'Restore this version' }).click();
  assert.equal(
    await page.evaluate(() => window.paintGenerations.calls().filter(([name]) => name === 'restoreGeneration').length),
    0,
  );
  await roomDialogAccessibility(page);
  await dialog.getByRole('button', { name: 'Replace shared artwork' }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(
    await page.evaluate(() => window.paintGenerations.calls().find(([name]) => name === 'restoreGeneration')),
    ['restoreGeneration', 2],
  );
  await page.evaluate(() => window.paintGenerations.change({ role: 'owner' }));
  await page.getByRole('button', { name: 'Project versions' }).click();
  await dialog.getByRole('button', { name: 'Delete server recovery copy' }).click();
  assert.equal(
    await page.evaluate(() => window.paintGenerations.calls().filter(([name]) => name === 'retireGeneration').length),
    0,
  );
  await dialog.getByRole('button', { name: 'Permanently delete this server copy' }).click();
  await dialog.getByText('No previous server version is available.', { exact: true }).waitFor();
  await expectRoomFocus(page, dialog.getByRole('button', { name: 'Refresh previous version' }));
  assert.deepEqual(
    await page.evaluate(() => window.paintGenerations.calls().find(([name]) => name === 'retireGeneration')),
    ['retireGeneration', 3],
  );
  await roomDialogAccessibility(page);
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(
    await page.evaluate(() => window.paintGenerations.calls().filter(([name]) => name === 'resume').length),
    0,
  );
}
