import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';

// Separate browser contexts keep the online peer connected while the editor goes offline.
export async function verifyConcurrentOfflineStrokes(owner, editor) {
  await Promise.all([waitRoomSaved(owner), waitRoomSaved(editor)]);
  const baseline = await digest(owner);
  assert.equal(await digest(editor), baseline, 'Peers begin with identical pixels');
  let offlinePixels;
  let onlinePixels;
  await editor.context().setOffline(true);
  try {
    await editor.waitForFunction(() => window.paintAuthorized.status()?.connection === 'offline');
    await draw(editor, '#2b9bd0', { x: 90, y: 440 }, { x: 190, y: 470 });
    await editor.waitForFunction(() => {
      const state = window.paintAuthorized.status();
      return state?.connection === 'offline' && state.pendingOperations > 0 && state.localReady && !state.durable;
    });
    offlinePixels = await digest(editor);
    assert.notEqual(offlinePixels, baseline, 'Offline stroke changes cached artwork');
    assert.equal(await digest(owner), baseline, 'Offline stroke has not reached the peer');

    await draw(owner, '#af8039', { x: 760, y: 60 }, { x: 850, y: 100 });
    await waitRoomSaved(owner);
    onlinePixels = await digest(owner);
    assert.notEqual(onlinePixels, baseline, 'Peer stroke reached the service');
    assert.notEqual(onlinePixels, offlinePixels, 'Edits remain independent while disconnected');
    assert.equal(await digest(editor), offlinePixels, 'Peer updates cannot erase an offline stroke');
  } finally {
    await editor.context().setOffline(false);
  }

  await Promise.all([waitRoomSaved(owner), waitRoomSaved(editor)]);
  const merged = await digest(owner);
  await waitRoomPixels(editor, merged);
  assert.notEqual(merged, offlinePixels, 'Reconnected image includes the online peer edit');
  assert.notEqual(merged, onlinePixels, 'Reconnected image includes the offline edit');
  assert.deepEqual(
    await editor.evaluate(async () =>
      (await window.paintAuthorized.records()).filter((record) => record.active).map((record) => record.pending),
    ),
    [0],
    'The recovered outbox is empty after durable acknowledgement',
  );
}
