import assert from 'node:assert/strict';
import { joinRoom, roomInvite, shareRoom, waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

async function prepareRaster(page) {
  await page.locator('#new').click();
  const dialog = page.getByRole('dialog', { name: 'New image' });
  await dialog.getByRole('spinbutton', { name: 'Canvas width (px)' }).fill('96');
  await dialog.getByRole('spinbutton', { name: 'Canvas height (px)' }).fill('64');
  await dialog.getByRole('button', { name: 'Create image' }).click();
  await page.waitForFunction(() => document.getElementById('image').width === 96);
  await draw(page, '#d64135', { x: 18, y: 30 }, { x: 73, y: 30 });
}

async function warp(page, mode) {
  await page.locator('#liquify').click();
  const dialog = page.getByRole('dialog', { name: 'Liquify' });
  await dialog.getByLabel('Mode').selectOption(mode);
  const preview = dialog.getByRole('application', { name: 'Image to reshape' });
  await preview.focus();
  for (const key of ['Space', 'ArrowRight', 'Space']) await page.keyboard.press(key);
  const pixels = await preview.locator('canvas').evaluate(async (canvas) => {
    const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', rgba));
    return Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('');
  });
  return { dialog, pixels };
}

function applyLiquify(dialog) {
  return dialog.getByRole('button', { name: 'Apply', exact: true }).click();
}

export async function verifyV3ServiceLiquify({ client, url, content, serviceOrigin, errors }) {
  const owner = await client();
  const editor = await client({ joinOnly: true });
  try {
    await prepareRaster(owner);
    await shareRoom(owner);
    await joinRoom(editor, await roomInvite(owner, 'editor'), 'Independent Liquify editor');
    const initial = await waitV3Generation(owner, 1);
    const original = await digest(owner);
    await waitRoomPixels(editor, original);

    const applied = await warp(owner, 'bloat');
    assert.notEqual(applied.pixels, original);
    await applyLiquify(applied.dialog);
    await applied.dialog.waitFor({ state: 'detached' });
    const saved = await waitV3Generation(owner, 1);
    assert.equal(saved.revision, initial.revision + 1);
    assert.equal(saved.operations, initial.operations + 1);
    await waitRoomPixels(owner, applied.pixels);
    await waitRoomPixels(editor, applied.pixels);
    assert.equal(await editor.locator('#undo').isDisabled(), true);

    const undo = owner.locator('#undo');
    await undo.click();
    await waitRoomPixels(owner, original);
    await waitRoomPixels(editor, original);
    assert.equal(await undo.isDisabled(), true);
    await owner.locator('#redo').click();
    await waitRoomPixels(owner, applied.pixels);
    await waitRoomPixels(editor, applied.pixels);
    assert.equal((await waitV3Generation(owner, 1)).revision, initial.revision + 3);

    await verifyV3OfflineRaster({
      editor,
      peer: owner,
      url,
      content,
      serviceOrigin,
      errors,
      async edit(page) {
        const pending = await warp(page, 'pucker');
        assert.notEqual(pending.pixels, applied.pixels);
        await applyLiquify(pending.dialog);
        return pending.pixels;
      },
    });
    console.log(
      'V3 Liquify: exact Apply, author-local Undo and Redo, and reconnect after one interrupted write passed',
    );
  } finally {
    await Promise.all([editor.context().close(), owner.context().close()]);
  }
}
