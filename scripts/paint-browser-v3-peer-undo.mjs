import assert from 'node:assert/strict';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

/** The peer has one own stroke, away from the stroke of the owner. Its Undo takes back only that stroke. */
export async function verifyV3PeerUndo(peer, owner, corrected, entries) {
  await peer.locator('#undo').click();
  const withoutStroke = await waitRoomPixels(peer, corrected, { changed: true });
  await waitRoomPixels(owner, withoutStroke);
  await waitRoomSaved(peer);
  assert.deepEqual((await waitV3Generation(owner, 1)).entries, entries, 'Peer cannot undo the owner’s correction');
  assert.equal(await peer.locator('#undo').isDisabled(), true, 'Peer has no more own steps');
  await peer.locator('#redo').click();
  for (const page of [peer, owner]) await waitRoomPixels(page, corrected);
  await waitRoomSaved(peer);
}
