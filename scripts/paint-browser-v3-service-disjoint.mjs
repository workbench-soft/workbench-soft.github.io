import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { closeRoom, openV3EditRoom } from './paint-browser-v3-edit-steps.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const own = [
  { x: 14, y: 14 },
  { x: 30, y: 14 },
];
const apart = [
  { x: 60, y: 40 },
  { x: 80, y: 40 },
];

async function paint(page, others, color, [from, to]) {
  const before = await digest(page);
  await draw(page, color, from, to);
  const pixels = await waitRoomPixels(page, before, { changed: true });
  await waitRoomSaved(page);
  for (const other of others) await waitRoomPixels(other, pixels);
  return pixels;
}
const move = async (page, others, id, pixels) => {
  await page.locator(id).click();
  for (const target of [page, ...others]) await waitRoomPixels(target, pixels);
  await waitRoomSaved(page);
};

/** Undo of an own stroke keeps a peer stroke on other pixels of the same layer. An overlap refuses. */
export async function verifyV3ServiceDisjoint(harness, url) {
  const room = await openV3EditRoom(harness, openV3RetouchProject, 2);
  let { editor } = room;
  const { owner, viewer } = room;
  try {
    for (const page of [editor, owner]) await select(page, retouchLayers.target);
    // The peer stroke alone gives the exact pixels to expect after the author's Undo.
    const peerOnly = await paint(owner, [editor, viewer], '#d64135', apart);
    await move(owner, [editor, viewer], '#undo', await digestWithout(owner, peerOnly));
    await paint(editor, [owner, viewer], '#2b9bd0', own);
    const both = await paint(owner, [editor, viewer], '#d64135', apart);
    for (const id of ['#undo', '#redo'])
      assert.equal(await viewer.locator(id).isDisabled(), true, `A viewer has no ${id}`);
    await move(editor, [owner, viewer], '#undo', peerOnly);
    await move(editor, [owner, viewer], '#redo', both);
    const before = await waitV3Generation(editor, 1);
    const edit = (page) => page.locator('#undo').click();
    editor = await verifyV3OfflineRaster({ ...harness, editor, peer: owner, url, edit });
    await waitRoomPixels(editor, peerOnly);
    assert.equal((await waitV3Generation(editor, 1)).operations, before.operations + 1);

    await select(editor, retouchLayers.target);
    await paint(editor, [owner, viewer], '#2b9bd0', own);
    const covered = await paint(owner, [editor, viewer], '#27ae60', own);
    await editor.waitForFunction(() => document.querySelector('#undo').disabled);
    assert.equal(await digest(editor), covered, 'An overlapped stroke stays');
    console.log('V3 history: Undo and Redo around a peer stroke, an overlap refusal and one replay passed');
  } finally {
    await closeRoom([editor, owner, viewer]);
  }
}

/** The pixels before the only stroke of the page, read from a page that undid it. */
async function digestWithout(page, painted) {
  await page.locator('#undo').click();
  const original = await waitRoomPixels(page, painted, { changed: true });
  await waitRoomSaved(page);
  await page.locator('#redo').click();
  await waitRoomPixels(page, painted);
  await waitRoomSaved(page);
  return original;
}
