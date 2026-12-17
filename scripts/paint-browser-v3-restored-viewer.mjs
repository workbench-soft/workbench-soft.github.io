import assert from 'node:assert/strict';
import { joinRoom, waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

export async function verifyRestoredV3Viewer({ client, contexts, service }, invitation, entries, pixels) {
  await Promise.all(contexts.splice(0).map((context) => context.close()));
  await service.restart();
  const viewer = await client({ viewport: { width: 390, height: 844 }, hasTouch: true, joinOnly: true });
  await joinRoom(viewer, invitation, 'Fresh V3 viewer');
  const fresh = await waitV3Generation(viewer, 5);
  assert.deepEqual(fresh.entries, entries);
  await waitRoomPixels(viewer, pixels);
  await viewer.locator('#colorCorrection').tap();
  await viewer.getByText('View only. Ask the project owner for editing access.').waitFor();
  assert.equal(await viewer.getByRole('dialog', { name: 'Color correction' }).count(), 0);
  assert.equal((await waitV3Generation(viewer, 5)).revision, fresh.revision);
}
