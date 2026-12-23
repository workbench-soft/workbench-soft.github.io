import assert from 'node:assert/strict';
import { joinRoom, roomInvite, shareRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { openV3RetouchProject } from './paint-browser-v3-retouch-project.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

/** A room made from an opened project file accepts strokes on its ordinary layers. */
export async function verifyV3OpenedProject({ client }) {
  const owner = await client();
  const editor = await client({ joinOnly: true });
  try {
    await openV3RetouchProject(owner);
    await shareRoom(owner, { expectedLayers: 2 });
    await joinRoom(editor, await roomInvite(owner, 'editor'), 'Opened project editor');
    const before = await waitV3Generation(owner, 1);
    const original = await digest(owner);
    await waitRoomPixels(editor, original);

    await draw(owner, '#2b9bd0', { x: 20, y: 24 }, { x: 40, y: 24 });
    const edited = await waitRoomPixels(owner, original, { changed: true });
    await waitRoomSaved(owner);
    await waitRoomPixels(editor, edited);
    assert.equal((await waitV3Generation(owner, 1)).operations, before.operations + 1);
    await owner.locator('#undo').click();
    await waitRoomPixels(owner, original);
    await waitRoomPixels(editor, original);
    await owner.locator('#redo').click();
    await waitRoomPixels(editor, edited);
    console.log('V3 opened project: ordinary layers accept strokes with exact peer Undo and Redo');
  } finally {
    await Promise.all([editor.context().close(), owner.context().close()]);
  }
}
