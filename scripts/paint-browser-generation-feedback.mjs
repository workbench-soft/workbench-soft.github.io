import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { roomKeyboardTraversal } from './paint-browser-room-focus.mjs';
import { roomDialogLayout } from './paint-browser-room-layout.mjs';

export async function verifyGenerationFeedback(page) {
  await page.setViewportSize({ width: 320, height: 667 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const dialog = page.getByRole('dialog', { name: 'Saved shared projects' });
  await dialog.getByRole('heading', { name: 'Saved resized drawing' }).waitFor();
  await page.evaluate(() => window.paintGenerations.change({ error: 'operation' }));
  const alert = dialog.getByRole('alert');
  await alert.waitFor();
  assert.equal(await page.locator('.shared-room-error').count(), 0, 'Toolbar feedback does not overlay an open modal');
  assert.equal(await page.getByRole('alert').count(), 1, 'An external failure is announced once');
  assert.equal(await alert.evaluate((element) => getComputedStyle(element).position), 'static');
  await roomDialogLayout(page, dialog);
  await roomKeyboardTraversal(page, dialog);
  await roomDialogAccessibility(page);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  const toolbarAlert = page.locator('.shared-room-error');
  await toolbarAlert.waitFor();
  assert.ok(
    await toolbarAlert.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= innerWidth;
    }),
    'Closed-dialog feedback stays inside the 320px viewport',
  );
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.evaluate(() => window.paintGenerations.change({ error: null }));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1280, height: 900 });
}
