import assert from 'node:assert/strict';
import { draw } from './paint-browser-collaboration-utils.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { closeRoom, liveLayers, openV3EditRoom, verifyV3EditSteps } from './paint-browser-v3-edit-steps.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { editExposure } from './paint-browser-v3-service-actions.mjs';

const press = (id) => (page) => page.locator(id).click();
const count = (layers, entries) => (room) => {
  assert.equal(liveLayers(room).length, layers);
  assert.equal(room.entries.length, entries);
};
const steps = [
  { name: 'duplicate', run: press('#layerDuplicate'), check: count(3, 0) },
  { name: 'merge', run: press('#layerMerge'), check: count(2, 0) },
  { name: 'correction', run: (page) => editExposure(page, 0.5), check: count(2, 1) },
  {
    name: 'corrected duplicate',
    run: press('#layerDuplicate'),
    check(room) {
      count(3, 2)(room);
      const [first, second] = room.entries.map(([, entry]) => entry.stack);
      assert.deepEqual(first.records[0].recipe, second.records[0].recipe, 'A duplicate keeps its correction editable');
    },
  },
  { name: 'delete', run: press('#layerDelete'), check: count(2, 2) },
  { name: 'add', run: press('#layerAdd'), check: count(3, 2) },
  {
    name: 'stroke on the new layer',
    run: (page) => draw(page, '#2b9bd0', { x: 20, y: 24 }, { x: 40, y: 24 }),
    operations: 1,
    check: count(3, 2),
  },
];

/** Add, duplicate, merge and delete are single durable edits. Undo restores the same layer identities. */
export async function verifyV3ServiceLifecycle(harness, url) {
  const room = await openV3EditRoom(harness, openV3RetouchProject, 2);
  let { editor } = room;
  const { owner, viewer } = room;
  try {
    for (const id of ['#layerAdd', '#layerDuplicate', '#layerDelete', '#layerMerge'])
      assert.equal(await viewer.locator(id).isDisabled(), true, 'A viewer cannot change layers');
    await select(editor, retouchLayers.locked);
    assert.equal(await editor.locator('#layerDelete').isDisabled(), true, 'A locked layer cannot be deleted');
    await select(editor, retouchLayers.target);
    await verifyV3EditSteps(room, steps);
    const edit = press('#layerDelete');
    editor = await verifyV3OfflineRaster({ ...harness, editor, peer: owner, url, operations: 0, edit });
    console.log('V3 layers: add, duplicate, merge and delete with exact peers, history and one replay passed');
  } finally {
    await closeRoom([editor, owner, viewer]);
  }
}
