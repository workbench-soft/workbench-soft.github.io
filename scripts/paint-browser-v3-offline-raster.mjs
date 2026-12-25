import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { authorizedPage, waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { waitForBrowser } from './paint-browser-wait.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

// The browser frees a closed tab's room lock shortly after close() returns.
// Until then the editor rightly refuses the project as open in another tab.
export function waitTabRelease(page) {
  return waitForBrowser(
    page,
    async () => {
      const { held } = await navigator.locks.query();
      return !held.some(({ name }) => name.startsWith('paint:shared-room:'));
    },
    undefined,
    { label: 'Room lock release of the closed tab' },
  );
}

export async function verifyV3OfflineRaster({
  editor,
  peer,
  url,
  content,
  serviceOrigin,
  errors,
  operations = 1,
  edit = (page) => draw(page, '#2b9bd0', { x: 90, y: 265 }, { x: 190, y: 300 }),
}) {
  const before = await waitV3Generation(peer, 1);
  const raw = await digest(peer);
  const requests = [];
  const acknowledgements = [];
  let cut = true;
  const context = editor.context();
  const commits = serviceOrigin + '/v1/rooms/*/commits';
  await context.route(commits, async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    requests.push(route.request().postData());
    // The room connects again by itself, so the service stays away until the tab is closed.
    if (cut) return route.abort('failed');
    const response = await route.fetch();
    acknowledgements.push(await response.json());
    return route.fulfill({ response });
  });

  try {
    const expectedPixels = await edit(editor);
    await editor.waitForFunction(() => {
      const state = window.paintAuthorized.status();
      return state?.connection === 'offline' && state.pendingOperations === 1 && !state.durable;
    });
    assert.equal((await waitV3Generation(peer, 1)).revision, before.revision);
    assert.equal(await digest(peer), raw);
    // The waiting edit already shows on this device.
    if (expectedPixels) await waitRoomPixels(editor, expectedPixels);

    await editor.close();
    cut = false;
    const [first, ...attempts] = requests;
    const reopened = await authorizedPage(context, url, content, serviceOrigin, errors, 'join-only');
    await reopened.getByRole('button', { name: 'Saved shared projects' }).click();
    const saved = reopened.getByRole('dialog', { name: 'Saved shared projects' });
    await waitTabRelease(reopened);
    await saved.getByRole('button', { name: 'Reconnect and retry changes' }).click();
    await saved.waitFor({ state: 'hidden' });
    const after = await waitV3Generation(reopened, 1);
    assert.equal(after.revision, before.revision + 1);
    assert.equal(after.operations, before.operations + operations);
    assert.deepEqual(requests, [first, ...attempts, first], 'The saved edit retries the exact request once');
    assert.ok(attempts.every((attempt) => attempt === first));
    assert.deepEqual(acknowledgements, [
      {
        v: 1,
        type: 'ack',
        id: JSON.parse(first).id,
        revision: after.revision,
        epoch: 1,
        durable: true,
      },
    ]);
    const recovered = expectedPixels
      ? await waitRoomPixels(peer, expectedPixels)
      : await waitRoomPixels(peer, raw, { changed: true });
    await waitRoomPixels(reopened, recovered);
    return reopened;
  } finally {
    await context.unroute(commits);
  }
}
