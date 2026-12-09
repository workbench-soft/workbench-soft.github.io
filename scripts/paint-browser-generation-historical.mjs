import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { roomKeyboardTraversal } from './paint-browser-room-focus.mjs';
import { roomDialogLayout } from './paint-browser-room-layout.mjs';

export async function verifyHistoricalGenerationOpening(page) {
  await page.evaluate(() => {
    window.paintGenerations.resetRetained();
    window.paintGenerations.change({
      mode: 'shared',
      busy: false,
      role: 'viewer',
      documentVersion: 3,
      epoch: 4,
      error: null,
      canReadGenerations: true,
      canOpenGeneration: false,
      canCheckpoint: false,
      canReplaceGeneration: false,
    });
  });
  await page.setViewportSize({ width: 320, height: 667 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Project versions' }).click();
  const dialog = page.getByRole('dialog', { name: 'Shared project versions' });
  const open = dialog.getByRole('button', { name: 'Open previous version for export', exact: true });
  await open.waitFor();
  assert.equal(await open.isDisabled(), true);
  await page.evaluate(() => window.paintGenerations.change({ canOpenGeneration: true }));
  await roomDialogLayout(page, dialog);
  await roomKeyboardTraversal(page, dialog);
  await roomDialogAccessibility(page);
  await open.click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(await page.evaluate(() => window.paintGenerations.calls().at(-1)), [
    'recoverGeneration',
    3,
    { epoch: 3, revision: 8, currentEpoch: 4, currentRevision: 10 },
  ]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1280, height: 900 });
}
