import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { joinRoom, roomInvite, shareRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { drag, pixel } from './paint-browser-move.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

async function chooseSmudge(page, strength) {
  await page.locator('[data-tool="smudge"]').click();
  await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
  await page.locator('#size').fill('24');
  await page.locator('#strength').fill(String(strength));
}

export async function verifyV3ServiceSmudge({ client, content, serviceOrigin, errors }, url) {
  const owner = await client();
  const editor = await client({ joinOnly: true });
  const viewer = await client({ joinOnly: true });
  try {
    await owner.locator('#new').click();
    const dialog = owner.getByRole('dialog', { name: 'New image' });
    await dialog.getByRole('spinbutton', { name: 'Canvas width (px)' }).fill('96');
    await dialog.getByRole('spinbutton', { name: 'Canvas height (px)' }).fill('64');
    await dialog.getByRole('button', { name: 'Create image' }).click();
    await owner.waitForFunction(() => document.getElementById('image').width === 96);
    await draw(owner, '#d64135', { x: 18, y: 32 }, { x: 39, y: 32 });
    await shareRoom(owner);
    await joinRoom(editor, await roomInvite(owner, 'editor'), 'Independent Smudge editor');
    await joinRoom(viewer, await roomInvite(owner, 'viewer'), 'Independent Smudge viewer');
    const before = await waitV3Generation(owner, 1);
    const original = await digest(owner);
    await waitRoomPixels(editor, original);
    await waitRoomPixels(viewer, original);
    const viewerSmudge = viewer.locator('[data-tool="smudge"]');
    await viewerSmudge.click();
    assert.equal(await viewerSmudge.getAttribute('aria-pressed'), 'false');
    await drag(viewer, { x: 38, y: 32 }, { x: 61, y: 32 });
    assert.equal(await digest(viewer), original, 'The viewer cannot smudge the shared raster');
    const paper = await pixel(owner, 52, 32);

    await chooseSmudge(owner, 0);
    await drag(owner, { x: 38, y: 32 }, { x: 61, y: 32 });
    await waitRoomSaved(owner);
    assert.equal(await digest(owner), original, 'Zero strength preserves the author raster');
    assert.equal((await waitV3Generation(owner, 1)).revision, before.revision);
    assert.equal(await owner.locator('#undo').isDisabled(), true);

    await owner.locator('#strength').fill('100');
    await drag(owner, { x: 38, y: 32 }, { x: 61, y: 32 });
    await waitRoomSaved(owner);
    const edited = await waitRoomPixels(owner, original, { changed: true });
    await waitRoomPixels(editor, edited);
    assert.ok((await pixel(editor, 52, 32))[1] < paper[1], 'The peer sees red pigment carried onto the white side');
    const committed = await waitV3Generation(owner, 1);
    assert.equal(committed.revision, before.revision + 1);
    assert.equal(committed.operations, before.operations + 1);
    assert.equal(await editor.locator('#undo').isDisabled(), true);

    await owner.locator('#undo').click();
    await waitRoomPixels(owner, original);
    await waitRoomPixels(editor, original);
    assert.equal(await owner.locator('#undo').isDisabled(), true, 'One stroke adds one author history entry');
    await owner.locator('#redo').click();
    await waitRoomPixels(owner, edited);
    await waitRoomPixels(editor, edited);

    await verifyV3OfflineRaster({
      editor,
      peer: owner,
      url,
      content,
      serviceOrigin,
      errors,
      async edit(page) {
        await chooseSmudge(page, 100);
        await drag(page, { x: 72, y: 32 }, { x: 40, y: 32 });
      },
    });
    console.log('V3 Smudge: one raster operation, exact peer history and durable retry passed');
  } finally {
    await Promise.all([editor, owner, viewer].map((page) => page.context().close()));
  }
}
