import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { joinRoom, roomInvite, shareRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { row, select, rename } from './paint-browser-versioned-utils.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const target = retouchLayers.target;

async function setOpacity(page, value) {
  await page.locator('#layerOpacity').fill(String(value));
  await page.locator('#layerOpacity').dispatchEvent('change');
}
const edits = [
  ['opacity', 0.55, (page) => setOpacity(page, 55)],
  ['blend', 'multiply', (page) => page.locator('#layerBlend').selectOption('multiply')],
  ['order', null, (page) => page.locator('#layerDown').click()],
  [
    'visible',
    false,
    (page) =>
      row(page, target)
        .getByRole('button', { name: 'Visibility of ' + target })
        .click(),
  ],
  [
    'locked',
    true,
    (page) =>
      row(page, target)
        .getByRole('button', { name: 'Lock ' + target })
        .click(),
  ],
];

async function verifyRefusals(viewer, author, before) {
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
export async function verifyV3ServiceLayers({ client, content, serviceOrigin, errors }, url) {
  const owner = await client();
  let editor = await client({ joinOnly: true });
  const viewer = await client({ joinOnly: true });
  try {
    await openV3RetouchProject(owner);
    await shareRoom(owner, { expectedLayers: 2 });
    await joinRoom(editor, await roomInvite(owner, 'editor'), 'Layer editor');
    await joinRoom(viewer, await roomInvite(owner, 'viewer'), 'Layer viewer');
    await select(editor, target);
    const states = [{ room: await waitV3Generation(editor, 1), pixels: await digest(editor) }];
    const id = states[0].room.properties.find((layer) => layer.name === target).id;
    await verifyRefusals(viewer, editor, states[0].room);
    const same = async (state) => {
      await waitRoomSaved(editor);
      assert.deepEqual((await waitV3Generation(editor, 1)).properties, state.room.properties);
      for (const page of [editor, owner, viewer]) await waitRoomPixels(page, state.pixels);
    };
    for (const [field, value, edit] of edits) {
      const previous = states.at(-1);
      await edit(editor);
      await editor.waitForFunction(
        async (revision) => (await window.paintAuthorized.v3ServerDocument()).revision > revision,
        previous.room.revision,
      );
      const room = await waitV3Generation(editor, 1);
      assert.equal(room.revision, previous.room.revision + 1, `${field} is one durable operation`);
      assert.equal(room.operations, previous.room.operations);
      const layer = room.properties.find((item) => item.id === id);
      if (value === null) assert.equal(room.layers.length, 2);
      else assert.equal(layer[field], value);
      states.push({ room, pixels: await digest(editor) });
      await same(states.at(-1));
    }
    assert.equal(await owner.locator('#undo').isDisabled(), true, 'A peer cannot undo another author');
    for (const state of states.slice(0, -1).reverse()) {
      await editor.locator('#undo').click();
      await same(state);
    }
    for (const state of states.slice(1)) {
      await editor.locator('#redo').click();
      await same(state);
    }
    while (await editor.locator('#undo').isEnabled()) {
      await editor.locator('#undo').click();
      await waitRoomSaved(editor);
    }
    await same(states[0]);
    await rename(editor, 'Renamed');
    await row(owner, 'Renamed').waitFor();
    await row(viewer, 'Renamed').waitFor();
    const edit = (page) => setOpacity(page, 40);
    const replay = { peer: owner, url, content, serviceOrigin, errors, operations: 0, edit };
    editor = await verifyV3OfflineRaster({ editor, ...replay });
    console.log('V3 layers: settings and order with exact peers, history, refusals and one replay passed');
  } finally {
    await Promise.all([editor, owner, viewer].map((page) => page.context().close()));
  }
}
