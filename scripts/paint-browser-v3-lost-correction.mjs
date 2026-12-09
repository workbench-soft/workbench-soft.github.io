import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { authorizedPage, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { prepareExposure, waitV3Generation } from './paint-browser-v3-service-actions.mjs';

async function reopenAfterLostReply({ owner, peer, url, content, serviceOrigin, errors }) {
  const before = await waitV3Generation(owner, 1);
  const raw = await digest(owner);
  const requests = [];
  const receipts = [];
  const context = owner.context();
  const commits = serviceOrigin + '/v1/rooms/*/commits';
  await context.route(commits, async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const dropReply = requests.push(route.request().postData()) === 1;
    const response = await route.fetch();
    receipts.push({ status: response.status(), body: await response.json() });
    return dropReply ? route.abort('failed') : route.fulfill({ response });
  });
  try {
    const dialog = await prepareExposure(owner, 0.5);
    await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
    await owner.waitForFunction(() => {
      const status = window.paintAuthorized.status();
      return status?.connection === 'offline' && status.pendingOperations === 1 && !status.durable;
    });
    const peerAfter = await waitV3Generation(peer, 1);
    const corrected = await waitRoomPixels(peer, raw, { changed: true });
    assert.equal(peerAfter.revision, before.revision + 1);

    await owner.close();
    const reopened = await authorizedPage(context, url, content, serviceOrigin, errors, true);
    await reopened.getByRole('button', { name: 'Saved shared projects' }).click();
    const saved = reopened.getByRole('dialog', { name: 'Saved shared projects' });
    await saved.getByRole('button', { name: 'Reconnect and retry changes' }).click();
    await saved.waitFor({ state: 'hidden' });
    const recovered = await waitV3Generation(reopened, 1);
    await waitRoomPixels(reopened, corrected);
    assert.equal(requests.length, 2, 'Recovery sends one retry');
    assert.equal(requests[1], requests[0], 'Recovery retries the exact saved request bytes');
    assert.equal(receipts[0].status, 200);
    assert.deepEqual(receipts[1], receipts[0], 'The real service returns the original durable acknowledgement');
    assert.equal(recovered.revision, peerAfter.revision);
    assert.deepEqual(recovered.entries, peerAfter.entries);
    return { reopened, raw, corrected };
  } finally {
    await context.unroute(commits);
  }
}

export async function verifyLostV3Correction(options) {
  const { reopened, raw, corrected } = await reopenAfterLostReply(options);
  const { peer } = options;
  await reopened.locator('#undo').click();
  await waitRoomSaved(reopened);
  await Promise.all([waitRoomPixels(reopened, raw), waitRoomPixels(peer, raw)]);
  await reopened.locator('#redo').click();
  await waitRoomSaved(reopened);
  await Promise.all([waitRoomPixels(reopened, corrected), waitRoomPixels(peer, corrected)]);
  return reopened;
}
