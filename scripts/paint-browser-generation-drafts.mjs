import assert from 'node:assert/strict';
import { roomDialogAccessibility } from './paint-browser-room-a11y.mjs';
import { expectRoomFocus } from './paint-browser-room-focus.mjs';

export async function verifyGenerationDrafts(page) {
  const dialog = page.getByRole('dialog', { name: 'Saved shared projects' });
  const row = dialog.locator('li').filter({ hasText: 'Saved replacement' });
  const open = async (retryable) => {
    await page.evaluate((retry) => window.paintGenerations.showDraft(retry), retryable);
    await page.getByRole('button', { name: 'Saved shared projects' }).click();
    await row.waitFor();
  };
  await open(true);
  assert.equal(await row.getByRole('button', { name: /Reconnect/ }).count(), 0);
  await row.getByRole('button', { name: 'Open original copy for export' }).waitFor();
  await row.getByRole('button', { name: 'Retry saved replacement' }).click();
  assert.equal(
    await page.evaluate(() => window.paintGenerations.calls().filter(([name]) => name === 'retryGeneration').length),
    0,
  );
  await page.setViewportSize({ width: 375, height: 850 });
  await roomDialogAccessibility(page);
  await row.getByRole('button', { name: 'Submit saved replacement' }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(
    await page.evaluate(() => window.paintGenerations.calls().find(([name]) => name === 'retryGeneration')),
    ['retryGeneration', 'replacement-draft'],
  );
  await open(false);
  assert.equal(await row.getByRole('button', { name: 'Retry saved replacement' }).count(), 0);
  await row.getByRole('button', { name: 'Open replacement draft for export' }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(
    await page.evaluate(() => window.paintGenerations.calls().find(([name]) => name === 'recoverGenerationDraft')),
    ['recoverGenerationDraft', 'replacement-draft'],
  );
  await open(false);
  await row.getByRole('button', { name: 'Discard replacement draft' }).click();
  assert.equal(
    await page.evaluate(
      () => window.paintGenerations.calls().filter(([name]) => name === 'discardGenerationDraft').length,
    ),
    0,
  );
  await row.getByRole('button', { name: 'Delete only this replacement draft' }).click();
  await row.waitFor({ state: 'hidden' });
  await dialog.getByRole('heading', { name: 'Saved resized drawing' }).waitFor();
  await expectRoomFocus(page, dialog.getByRole('button', { name: 'Open cached copy for export', exact: true }));
  await roomDialogAccessibility(page);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.evaluate(() => window.paintGenerations.showDraft(true, false));
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  await row.waitFor();
  await row.getByText('The service outcome is unconfirmed.', { exact: false }).waitFor();
  assert.equal(await row.getByRole('button', { name: 'Discard replacement draft' }).count(), 0);
  await row.getByRole('button', { name: 'Open replacement draft for export' }).waitFor();
  await row.getByRole('button', { name: 'Retry saved replacement' }).waitFor();
  await roomDialogAccessibility(page);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.evaluate(() => window.paintGenerations.showDraft(false, true, true));
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  await row.getByText('The service confirmed this request was not accepted.', { exact: false }).waitFor();
  assert.equal(await row.getByRole('button', { name: 'Retry saved replacement' }).count(), 0);
  await roomDialogAccessibility(page);
  await row.getByRole('button', { name: 'Discard replacement draft' }).click();
  await row.getByRole('button', { name: 'Delete only this replacement draft' }).click();
  await row.waitFor({ state: 'hidden' });
  assert.deepEqual(await page.evaluate(() => window.paintGenerations.calls().at(-1)), [
    'discardGenerationDraft',
    'replacement-draft',
    'rejected-request',
  ]);
  await roomDialogAccessibility(page);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 1280, height: 900 });
}
