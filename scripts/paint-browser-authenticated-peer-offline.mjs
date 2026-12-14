import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { waitRoomPixels } from './paint-browser-authenticated-pixels.mjs';
import { captureStrokeRaster, expectedStrokeMerge, rasterDigest } from './paint-browser-stroke-merge.mjs';

// Separate browser contexts keep the online peer connected while the editor goes offline.
export async function verifyConcurrentOfflineStrokes(owner, editor) {
  await Promise.all([waitRoomSaved(owner), waitRoomSaved(editor)]);
  const baselineRaster = await captureStrokeRaster(owner);
  const baseline = rasterDigest(baselineRaster);
  assert.equal(await digest(editor), baseline, 'Peers begin with identical pixels');
  let expected;
  await editor.context().setOffline(true);
  try {
    await editor.waitForFunction(() => window.paintAuthorized.status()?.connection === 'offline');
    await draw(editor, '#2b9bd0', { x: 90, y: 440 }, { x: 190, y: 470 });
    await editor.waitForFunction(() => {
      const state = window.paintAuthorized.status();
      return state?.connection === 'offline' && state.pendingOperations > 0 && state.localReady && !state.durable;
    });
    const offline = await captureStrokeRaster(editor);
    const offlinePixels = rasterDigest(offline);
    assert.notEqual(offlinePixels, baseline, 'Offline stroke changes cached artwork');
    assert.equal(await digest(owner), baseline, 'Offline stroke has not reached the peer');

    await draw(owner, '#af8039', { x: 760, y: 60 }, { x: 850, y: 100 });
    await waitRoomSaved(owner);
    const online = await captureStrokeRaster(owner);
    const onlinePixels = rasterDigest(online);
    assert.notEqual(onlinePixels, baseline, 'Peer stroke reached the service');
    assert.notEqual(onlinePixels, offlinePixels, 'Edits remain independent while disconnected');
    assert.equal(await digest(editor), offlinePixels, 'Peer updates cannot erase an offline stroke');
    expected = expectedStrokeMerge(baselineRaster, offline, online);
  } finally {
    await editor.context().setOffline(false);
  }

  await Promise.all([waitRoomSaved(owner), waitRoomSaved(editor)]);
  await Promise.all([waitRoomPixels(owner, expected), waitRoomPixels(editor, expected)]);
  await Promise.all([waitRoomSaved(owner), waitRoomSaved(editor)]);
  assert.deepEqual(
    await editor.evaluate(async () =>
      (await window.paintAuthorized.records()).filter((record) => record.active).map((record) => record.pending),
    ),
    [0],
    'The recovered outbox is empty after durable acknowledgement',
  );
}
