import assert from 'node:assert/strict';
import { select } from './paint-browser-versioned-utils.mjs';
import { closeRoom, openV3EditRoom, verifyV3EditSteps } from './paint-browser-v3-edit-steps.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { tool, transformKey, transformSteps } from './paint-browser-v3-transform-steps.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

/** Moves, rotations, resizes and lifted selections are single durable edits with exact Undo. */
export async function verifyV3ServiceTransform(harness, url) {
  const room = await openV3EditRoom(harness, openV3RetouchProject, 2);
  let { editor } = room;
  const { owner, viewer } = room;
  try {
    await tool(viewer, 'transform');
    const pressed = await viewer.locator('[data-tool="transform"]').getAttribute('aria-pressed');
    assert.equal(pressed, 'false', 'A viewer cannot move a layer');
    await tool(editor, 'transform');
    for (const id of ['#snapEnabled', '#moveAutoSelect']) await editor.locator(id).uncheck();
    await select(editor, retouchLayers.locked);
    const before = await waitV3Generation(editor, 1);
    await transformKey('ArrowRight')(editor);
    assert.equal((await waitV3Generation(editor, 1)).revision, before.revision, 'A locked layer cannot be moved');
    await select(editor, retouchLayers.target);
    await verifyV3EditSteps(room, transformSteps);
    await select(editor, retouchLayers.target);
    const edit = transformKey('Shift+ArrowDown');
    editor = await verifyV3OfflineRaster({ ...harness, editor, peer: owner, url, edit });
    console.log('V3 transform: move, rotate, resize and selection edits with exact peers and one replay passed');
  } finally {
    await closeRoom([editor, owner, viewer]);
  }
}
