import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { joinRoom, roomInvite, shareRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { waitForBrowser } from './paint-browser-wait.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

/** Live layers with the object record that the newest result left on each. */
export const liveLayers = (room) =>
  room.properties.filter((layer) => !layer.deleted).map((layer) => ({ ...layer, object: room.objects[layer.id] }));

/** An owner shares, and an editor and a viewer join. The editor is the author of each step. */
export async function openV3EditRoom({ client }, prepare, expectedLayers) {
  const owner = await client();
  const editor = await client({ joinOnly: true });
  const viewer = await client({ joinOnly: true });
  await prepare(owner);
  await shareRoom(owner, { expectedLayers });
  await joinRoom(editor, await roomInvite(owner, 'editor'), 'V3 editor');
  await joinRoom(viewer, await roomInvite(owner, 'viewer'), 'V3 viewer');
  await waitRoomPixels(editor, await digest(owner));
  return { owner, editor, viewer };
}

export const closeRoom = (pages) => Promise.all(pages.map((page) => page.context().close()));

/** Runs each step as one durable operation, then undoes and redoes all of them with exact peers. */
export async function verifyV3EditSteps({ owner, editor, viewer }, steps) {
  const same = async (state) => {
    await waitRoomSaved(editor);
    assert.deepEqual(liveLayers(await waitV3Generation(editor, 1)), liveLayers(state.room));
    for (const page of [editor, owner, viewer]) await waitRoomPixels(page, state.pixels);
  };
  const states = [{ room: await waitV3Generation(editor, 1), pixels: await digest(editor) }];
  for (const { name, run, operations = 0, check } of steps) {
    const previous = states.at(-1).room;
    await run(editor);
    await waitForBrowser(
      editor,
      async (revision) => (await window.paintAuthorized.v3ServerDocument()).revision > revision,
      previous.revision,
      { label: `Saved edit: ${name}` },
    );
    const room = await waitV3Generation(editor, 1);
    assert.equal(room.revision, previous.revision + 1, `${name} is one durable operation`);
    assert.equal(room.operations, previous.operations + operations, `${name} adds ${operations} raster operations`);
    check?.(room, previous);
    states.push({ room, pixels: await digest(editor) });
    await same(states.at(-1));
  }
  assert.equal(await owner.locator('#undo').isDisabled(), true, 'A peer cannot undo another author');
  for (const state of states.slice(0, -1).reverse()) {
    await editor.locator('#undo').click();
    await same(state);
  }
  assert.equal(await editor.locator('#undo').isDisabled(), true, 'Each step adds one history entry');
  for (const state of states.slice(1)) {
    await editor.locator('#redo').click();
    await same(state);
  }
  return states;
}
