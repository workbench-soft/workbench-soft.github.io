import assert from 'node:assert/strict';
import { backupCommand } from '../apps/paint/test/room-backup-fixture.mjs';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { joinRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { closeRoom, liveLayers, openV3EditRoom } from './paint-browser-v3-edit-steps.mjs';
import { openV3RetouchProject } from './paint-browser-v3-retouch-project.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';
import { createText } from './paint-browser-v3-text-actions.mjs';

// The new room has another owner and no history, so the author and the picture names differ.
const visible = (room) =>
  liveLayers(room).map(({ createdBy: _author, asset: _asset, object: _object, ...rest }) => rest);
const texts = ({ objects }) => Object.values(objects).flatMap((object) => (object?.text ? [object.text.value] : []));

/** The editor does not show the owner key, so the drill reads it from a request to the local Worker. */
async function ownerKey(page) {
  const request = page.waitForRequest((sent) => /\/v1\/rooms\/[a-f0-9]{32}\//.test(sent.url()));
  await draw(page, '#d64135', { x: 60, y: 40 }, { x: 80, y: 40 });
  const sent = await request;
  const { authorization } = await sent.allHeaders();
  return { room: new URL(sent.url()).pathname.split('/')[3], token: authorization.replace('Bearer ', '') };
}

/** The backup drill: export a drawn room, restore it into a new one, and open that one in the editor. */
export async function verifyV3ServiceBackup(harness) {
  const cleanups = [];
  const { owner, editor, viewer } = await openV3EditRoom(harness, openV3RetouchProject, 2);
  const pages = [owner, editor, viewer];
  try {
    await createText(editor);
    await waitRoomSaved(editor);
    const { room, token } = await ownerKey(owner);
    await waitRoomSaved(owner);
    const pixels = await digest(owner);
    const before = await waitV3Generation(owner, 1);
    const tool = await backupCommand((task) => cleanups.push(task), harness.service);
    await tool.backup(room, token);
    await tool.restore();
    const { invitation } = await tool.keys();

    const fresh = await harness.client({ joinOnly: true });
    pages.push(fresh);
    await joinRoom(fresh, invitation, 'Restored editor');
    await waitRoomPixels(fresh, pixels);
    const after = await waitV3Generation(fresh, 1);
    assert.deepEqual(visible(after), visible(before));
    assert.deepEqual(texts(after), ['Shared'], 'Text stays editable');
    assert.equal(after.operations, 0, 'The new room starts without history');
    await draw(fresh, '#2b9bd0', { x: 20, y: 20 }, { x: 40, y: 20 });
    await waitRoomSaved(fresh);
    assert.equal((await waitV3Generation(owner, 1)).revision, before.revision, 'The old room does not change');
    console.log('V3 backup: a restored room opens with exact pixels, editable text and new strokes');
  } finally {
    await closeRoom(pages);
    for (const cleanup of cleanups) await cleanup();
  }
}
