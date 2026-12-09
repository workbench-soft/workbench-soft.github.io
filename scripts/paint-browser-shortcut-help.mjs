import assert from 'node:assert/strict';

export async function verifyShortcutHelp(page, audit) {
  await audit('Editor');
  const button = page.locator('#shortcutHelpButton');
  const panel = page.locator('#shortcutHelpPanel');
  assert.equal(await page.locator('.options #modifierHints, .options #canvasHelp').count(), 0);
  assert.equal(await panel.isVisible(), false);
  await button.click();
  await panel.waitFor({ state: 'visible' });
  await panel.getByText('Smart selection', { exact: true }).waitFor();
  assert.equal(await panel.getByText('Q', { exact: true }).count(), 1);
  assert.equal(await panel.getAttribute('aria-modal'), 'false');
  const anchor = await button.boundingBox();
  const popup = await panel.boundingBox();
  assert.ok(anchor && popup && popup.y + popup.height <= anchor.y, 'Popup opens just above help');
  assert.ok(Math.abs(popup.x + popup.width - anchor.x - anchor.width) <= 12, 'Popup stays right-aligned');
  await audit('Keyboard shortcut help');
  await page.keyboard.press('Escape');
  await panel.waitFor({ state: 'hidden' });
  assert.equal(await button.evaluate((node) => document.activeElement === node), true);
  await button.click();
  await panel.getByRole('button', { name: 'Close keyboard shortcuts' }).click();
  await panel.waitFor({ state: 'hidden' });
  await button.click();
  await page.locator('.options #toolName').click();
  await panel.waitFor({ state: 'hidden' });
}
