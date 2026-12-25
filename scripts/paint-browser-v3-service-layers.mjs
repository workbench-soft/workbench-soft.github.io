import assert from 'node:assert/strict';
import { waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { row, select, rename } from './paint-browser-versioned-utils.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { closeRoom, openV3EditRoom, verifyV3EditSteps } from './paint-browser-v3-edit-steps.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const target = retouchLayers.target;
const field = (key, value) => (room) =>
  assert.equal(room.properties.find((layer) => layer.name === target)[key], value);

async function setOpacity(page, value) {
  await page.locator('#layerOpacity').fill(String(value));
  await page.locator('#layerOpacity').dispatchEvent('change');
}
const toggle = (action) => (page) =>
  row(page, target)
    .getByRole('button', { name: `${action} ${target}` })
    .click();
const steps = [
  { name: 'opacity', run: (page) => setOpacity(page, 55), check: field('opacity', 0.55) },
  {
    name: 'blend',
    run: (page) => page.locator('#layerBlend').selectOption('multiply'),
    check: field('blend', 'multiply'),
  },
  {
    name: 'order',
    run: (page) => page.locator('#layerDown').click(),
    check: (room, previous) => assert.deepEqual(room.layers, previous.layers.toReversed()),
  },
  { name: 'visibility', run: toggle('Visibility of'), check: field('visible', false) },
  { name: 'lock', run: toggle('Lock'), check: field('locked', true) },
];

async function verifyRefusals(viewer, author) {
  const before = await waitV3Generation(author, 1);
  assert.equal(await viewer.locator('#layerOpacity').isDisabled(), true, 'A viewer has no layer controls');
  assert.equal(await viewer.locator('#layerRename').isDisabled(), true);
  assert.equal(await viewer.getByRole('button', { name: 'Lock ' + target }).isDisabled(), true);
  await select(author, retouchLayers.locked);
  await setOpacity(author, 20);
  await author.locator('#status', { hasText: 'Unlock the layer before changing it.' }).waitFor();
  assert.deepEqual(await waitV3Generation(author, 1), before, 'A locked layer keeps its settings');
  await select(author, target);
}

/** Layer settings and order are single durable edits with author-local history. */
export async function verifyV3ServiceLayers(harness, url) {
  const room = await openV3EditRoom(harness, openV3RetouchProject, 2);
  let { editor } = room;
  const { owner, viewer } = room;
  try {
    await select(editor, target);
    await verifyRefusals(viewer, editor);
    await verifyV3EditSteps(room, steps);
    while (await editor.locator('#undo').isEnabled()) {
      await editor.locator('#undo').click();
      await waitRoomSaved(editor);
    }
    await rename(editor, 'Renamed');
    for (const page of [owner, viewer]) await row(page, 'Renamed').waitFor();
    const edit = (page) => setOpacity(page, 40);
    editor = await verifyV3OfflineRaster({ ...harness, editor, peer: owner, url, operations: 0, edit });
    console.log('V3 layers: settings and order with exact peers, history, refusals and one replay passed');
  } finally {
    await closeRoom([editor, owner, viewer]);
  }
}
