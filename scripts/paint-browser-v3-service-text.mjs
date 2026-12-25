import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-move.mjs';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { closeRoom, liveLayers, openV3EditRoom, verifyV3EditSteps } from './paint-browser-v3-edit-steps.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';

const top = (room) => liveLayers(room).at(-1);

async function importImage(page) {
  const png = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 120, height: 40 });
    const context = canvas.getContext('2d');
    context.fillStyle = '#a531bb';
    context.fillRect(10, 5, 100, 30);
    return canvas.toDataURL().split(',')[1];
  });
  const file = { name: 'Imported.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') };
  await page.locator('#layerFile').setInputFiles(file);
}

async function createText(page) {
  await page.locator('[data-tool="text"]').click();
  await page.locator('#textContent').fill('Shared');
  await page.locator('#size').fill('12');
  await page.locator('#color').fill('#112233');
  await drag(page, { x: 4, y: 4 }, { x: 4, y: 4 });
}

const editText = (value, during) => async (page) => {
  await select(page, 'Shared');
  await page.locator('[data-tool="text"]').click();
  await page.locator('#editText').click();
  const dialog = page.getByRole('dialog', { name: 'Edit text layer' });
  await dialog.getByRole('textbox', { name: 'Text', exact: true }).fill(value);
  await during?.();
  await dialog.getByRole('button', { name: 'Apply text' }).click();
};

const steps = [
  {
    name: 'import',
    run: importImage,
    check: (room) => assert.equal(top(room).object.originalRaster.width, 120, 'The original pixels stay editable'),
  },
  { name: 'text', run: createText, check: (room) => assert.equal(top(room).object.text.value, 'Shared') },
  {
    name: 'edited text',
    run: editText('Edited'),
    operations: 1,
    check(room) {
      assert.equal(top(room).object.text.value, 'Edited');
      const { rect } = room.results.at(-1);
      assert.ok(rect.w * rect.h < 96 * 64, 'A result keeps only the pixels that change');
    },
  },
  {
    name: 'stroke on text',
    run: (page) => draw(page, '#2b9bd0', { x: 20, y: 34 }, { x: 40, y: 34 }),
    operations: 1,
    check: (room) => assert.equal(top(room).object.text, null, 'A stroke turns the text into pixels'),
  },
];

/** Import, text and a stroke on text are single durable edits. Undo brings the editable text back. */
export async function verifyV3ServiceText(harness, url) {
  const room = await openV3EditRoom(harness, openV3RetouchProject, 2);
  let { editor } = room;
  const { owner, viewer } = room;
  try {
    assert.equal(await viewer.locator('#layerImport').isDisabled(), true, 'A viewer cannot import');
    await viewer.locator('[data-tool="text"]').click();
    const pressed = await viewer.locator('[data-tool="text"]').getAttribute('aria-pressed');
    assert.equal(pressed, 'false', 'A viewer cannot add text');
    await select(editor, retouchLayers.target);
    await verifyV3EditSteps(room, steps);
    await editor.locator('#undo').click();
    await waitRoomSaved(editor);

    const peerStroke = async () => {
      await select(owner, retouchLayers.target);
      const before = await digest(editor);
      await draw(owner, '#d64135', { x: 60, y: 40 }, { x: 80, y: 40 });
      await waitRoomPixels(editor, before, { changed: true });
    };
    const before = await digest(owner);
    await editText('After a peer', peerStroke)(editor);
    await waitRoomPixels(owner, before, { changed: true });
    await waitRoomSaved(editor);
    const { text } = await editor.evaluate(async () => {
      const { objects, properties } = await window.paintAuthorized.v3ServerDocument();
      return objects[properties.at(-1).id];
    });
    assert.equal(text.value, 'After a peer', 'A peer stroke does not discard an open text form');

    editor = await verifyV3OfflineRaster({ ...harness, editor, peer: owner, url, edit: editText('Offline') });
    console.log('V3 text: import, text, edit and rasterize with exact peers, history and one replay passed');
  } finally {
    await closeRoom([editor, owner, viewer]);
  }
}
