import assert from 'node:assert/strict';
import { verifyCheckboxFocus, verifyCheckboxTarget } from './paint-browser-export-checkbox.mjs';

export async function verifyAspectRatio(dialog, audit) {
  const { checkbox, label } = await verifyCheckboxTarget(dialog, 'Preserve aspect ratio');
  const width = dialog.getByRole('spinbutton', { name: 'Width (px)' });
  const height = dialog.getByRole('spinbutton', { name: 'Height (px)' });
  async function assertSize(w, h) {
    assert.equal(await width.inputValue(), String(w));
    assert.equal(await height.inputValue(), String(h));
  }
  assert.equal(await checkbox.isChecked(), true);
  await width.fill('640');
  await assertSize(640, 400);
  await height.fill('300');
  await assertSize(480, 300);
  await checkbox.press('Space');
  assert.equal(await checkbox.isChecked(), false);
  await verifyCheckboxFocus(label);
  await width.fill('800');
  await assertSize(800, 300);
  await height.fill('200');
  await assertSize(800, 200);
  await audit('PNG unlocked aspect ratio');
  await label.click();
  assert.equal(await checkbox.isChecked(), true);
  await assertSize(800, 500);
  await dialog.getByRole('button', { name: 'Original' }).click();
  await assertSize(960, 600);
}
