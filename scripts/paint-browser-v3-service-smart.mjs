import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { closeRoom, liveLayers, openV3EditRoom, verifyV3EditSteps } from './paint-browser-v3-edit-steps.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { inpaintArea, interruptedSmartSelect, smartMove, tiltShift } from './paint-browser-v3-smart-actions.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';

const area = [
  { x: 24, y: 18 },
  { x: 36, y: 30 },
];
const steps = [
  {
    name: 'inpaint',
    run: inpaintArea(...area),
    operations: 1,
    check({ results }) {
      const { rect } = results.at(-1);
      assert.ok(rect.w * rect.h < 96 * 52, 'Inpaint saves only the area it changed');
    },
  },
  {
    name: 'smart select and move',
    run: smartMove,
    operations: 1,
    check: (room) => assert.equal(liveLayers(room).length, 3, 'The object moves to a layer of its own'),
  },
  { name: 'tilt shift', run: tiltShift, operations: 1 },
];

/** Inpaint, Smart select and Tilt Shift results are single durable edits with exact Undo. */
export async function verifyV3ServiceSmart(harness, url) {
  const client = (options) => harness.client({ ...options, testUpscale: true });
  const room = await openV3EditRoom({ client }, openV3RetouchProject, 2);
  let { editor } = room;
  const { owner, viewer } = room;
  try {
    await viewer.locator('#tiltShift').click();
    await viewer.getByRole('status').filter({ hasText: 'View only' }).waitFor();
    for (const id of ['smart', 'inpaint']) {
      await viewer.locator(`[data-tool="${id}"]`).click();
      const pressed = await viewer.locator(`[data-tool="${id}"]`).getAttribute('aria-pressed');
      assert.equal(pressed, 'false', `A viewer cannot use ${id}`);
    }
    await select(editor, retouchLayers.locked);
    await editor.locator('#tiltShift').click();
    await editor.getByRole('status').filter({ hasText: 'unlocked' }).waitFor();
    await select(editor, retouchLayers.target);
    await verifyV3EditSteps(room, steps);

    const peerStroke = async () => {
      await select(owner, retouchLayers.target);
      await draw(owner, '#d64135', { x: 60, y: 40 }, { x: 80, y: 40 });
      await waitRoomSaved(owner);
    };
    await inpaintArea({ x: 26, y: 38 }, { x: 34, y: 46 }, peerStroke)(editor);
    await waitRoomSaved(editor);
    const both = await digest(editor);
    await waitRoomPixels(owner, both);

    await interruptedSmartSelect(owner, async () => {
      await tiltShift(editor);
      await waitRoomPixels(owner, both, { changed: true });
    });
    editor = await verifyV3OfflineRaster({ ...harness, editor, peer: owner, url, edit: tiltShift });
    console.log('V3 smart results: Inpaint, Smart select and Tilt Shift with exact peers and one replay passed');
  } finally {
    await closeRoom([editor, owner, viewer]);
  }
}
