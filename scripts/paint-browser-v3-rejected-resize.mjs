import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { authorizedPage, waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';
import {
  prepareRejectedResize,
  readDownload,
  savedProjects,
  verifyRejectedResizeCopies,
} from './paint-browser-v3-rejected-resize-copies.mjs';

export async function verifyRejectedV3Resize({ editor, owner, url, content, serviceOrigin, errors }) {
  await editor.getByRole('button', { name: 'Reconnect', exact: true }).click();
  const before = await waitV3Generation(editor, 5);
  const originalPixels = await digest(editor);
  const original = JSON.parse(await readDownload(editor, editor.locator('#projectSave')));
  const context = editor.context();
  const route = serviceOrigin + '/v1/rooms/*/generations';
  const outcome = route + '/outcome';
  const requests = [],
    responses = [],
    proofs = [];
  await context.route(route, async (request) => {
    if (request.request().method() !== 'POST') return request.continue();
    if (requests.push(request.request().postData()) === 1) return request.abort('failed');
    const response = await request.fetch();
    responses.push({ status: response.status(), body: await response.json() });
    return request.fulfill({ response });
  });
  await context.route(outcome, async (request) => {
    const response = await request.fetch();
    proofs.push({ request: request.request().postData(), status: response.status(), body: await response.json() });
    return request.fulfill({ response });
  });
  try {
    const candidatePixels = await prepareRejectedResize(editor);
    assert.equal(requests.length, 1);
    assert.equal((await waitV3Generation(owner, 5)).revision, before.revision);
    await editor.close();

    await draw(owner, '#146d35', { x: 470, y: 400 }, { x: 580, y: 420 });
    const current = await waitV3Generation(owner, 5);
    assert.equal(current.revision, before.revision + 1);
    const canonical = await waitRoomPixels(owner, originalPixels, { changed: true });

    const reopened = await authorizedPage(context, url, content, serviceOrigin, errors, 'join-only');
    const saved = await savedProjects(reopened);
    await saved.getByText('The service outcome is unconfirmed.', { exact: false }).waitFor();
    assert.equal(await saved.getByRole('button', { name: 'Discard replacement draft' }).count(), 0);
    await saved.getByRole('button', { name: 'Retry saved replacement' }).click();
    await saved.getByRole('button', { name: 'Submit saved replacement' }).click();
    await saved.getByRole('button', { name: 'Refresh saved projects' }).click();
    await saved.getByText('The service confirmed this request was not accepted.', { exact: false }).waitFor();
    assert.deepEqual(requests, [requests[0], requests[0]], 'The exact journaled resize is retried');
    assert.deepEqual(responses, [{ status: 409, body: { v: 1, error: 'revision-conflict' } }]);
    assert.deepEqual(proofs, [
      {
        request: requests[0],
        status: 200,
        body: {
          v: 1,
          type: 'generation-rejected',
          id: JSON.parse(requests[0]).id,
          expectedEpoch: 5,
          expectedRevision: before.revision,
          epoch: 5,
          revision: current.revision,
        },
      },
    ]);
    assert.equal(await saved.getByRole('button', { name: 'Retry saved replacement' }).count(), 0);
    await verifyRejectedResizeCopies(reopened, saved, original, originalPixels, candidatePixels);
    const discard = await savedProjects(reopened);
    await discard.getByRole('button', { name: 'Discard replacement draft' }).click();
    await discard.getByRole('button', { name: 'Delete only this replacement draft' }).click();
    await discard.getByRole('button', { name: 'Reconnect to project' }).click();
    await discard.waitFor({ state: 'hidden' });
    const resumed = await waitV3Generation(reopened, 5);
    assert.deepEqual(resumed.entries, current.entries);
    assert.equal(resumed.revision, current.revision);
    await waitRoomPixels(reopened, canonical);
    await waitRoomPixels(owner, canonical);
    assert.equal(requests.length, 2);
    assert.equal(proofs.length, 1);
    return canonical;
  } finally {
    await context.unroute(route);
    await context.unroute(outcome);
  }
}
