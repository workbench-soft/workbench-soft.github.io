import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { roomConfirmationKeyboard } from './paint-browser-room-focus.mjs';

export async function verifyGenerationRecovery(page) {
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const dialog = page.getByRole('dialog', { name: 'Saved shared projects' });
  const saved = dialog.locator('li').filter({ hasText: 'Saved resized drawing' });
  await saved.waitFor();
  assert.equal(await saved.getByRole('button', { name: /Reconnect/ }).count(), 0);
  assert.equal(await saved.getByRole('button', { name: 'Open cached copy for export' }).count(), 1);
  await roomConfirmationKeyboard(
    page,
    saved.getByRole('button', { name: 'Open current shared project' }),
    'Open current version',
  );
  await saved.getByText('Those changes will not be sent.', { exact: false }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.paintGenerations.calls()), []);
  await roomDialogAccessibility(page);
  await saved.getByRole('button', { name: 'Open current version', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(await page.evaluate(() => window.paintGenerations.calls()), [['openCurrent', 'stale-draft']]);
  const versions = page.getByRole('button', { name: 'Project versions' });
  await versions.focus();
  await page.keyboard.press('Enter');
  const current = page.getByRole('dialog', { name: 'Shared project versions' });
  await current.getByRole('heading', { name: 'Version 1: Before resize' }).waitFor();
  assert.equal(await current.getByRole('button', { name: 'Save a checkpoint', exact: true }).isDisabled(), true);
  assert.equal(await current.getByRole('button', { name: 'Restore this version', exact: true }).isDisabled(), true);
  await page.evaluate(() => window.paintGenerations.change({ role: 'viewer' }));
  assert.equal(await current.getByRole('button', { name: 'Save a checkpoint', exact: true }).count(), 0);
  assert.equal(await current.getByRole('button', { name: 'Restore this version', exact: true }).count(), 0);
  assert.equal(await current.getByRole('button', { name: 'Delete server recovery copy', exact: true }).count(), 0);
  await page.setViewportSize({ width: 375, height: 850 });
  await roomDialogAccessibility(page);
  assert.ok(await current.evaluate((element) => element.getBoundingClientRect().width <= innerWidth));
  await page.keyboard.press('Escape');
  await current.waitFor({ state: 'hidden' });
  assert.equal(await versions.evaluate((element) => document.activeElement === element), true);
  await page.setViewportSize({ width: 1280, height: 900 });
}
