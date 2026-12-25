import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { authorizedPage, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { waitTabRelease } from './paint-browser-v3-offline-raster.mjs';

/** The place of an image pixel on the page. */
export async function imagePoint(page, { x, y }) {
  const box = await page.locator('#stage').boundingBox();
  const size = await page.locator('#image').evaluate(({ width, height }) => ({ width, height }));
  return { x: box.x + (x * box.width) / size.width, y: box.y + (y * box.height) / size.height };
}

export async function goOffline(page) {
  await page.context().setOffline(true);
  await page.waitForFunction(() => window.paintAuthorized.status()?.connection === 'offline');
}

/** Draws without a connection. The stroke shows at once and counts as one waiting change. */
export async function drawOffline(page, stroke, waiting) {
  const before = await digest(page);
  await draw(page, ...stroke);
  await page.waitForFunction((count) => {
    const state = window.paintAuthorized.status();
    return state?.connection === 'offline' && state.pendingOperations === count && !state.durable && !state.error;
  }, waiting);
  return waitRoomPixels(page, before, { changed: true });
}

/** Keeps the body of each commit request. `cut` stops each one on its way, as a dead network does. */
export async function recordCommits(context, serviceOrigin) {
  const route = serviceOrigin + '/v1/rooms/*/commits';
  const requests = [];
  let cut = false;
  await context.route(route, async (request) => {
    if (request.request().method() !== 'POST') return request.continue();
    const body = request.request().postData();
    requests.push({ id: JSON.parse(body).id, body });
    return cut ? request.abort('failed') : request.continue();
  });
  return {
    requests,
    cut: (value) => void (cut = value),
    stop: () => context.unroute(route),
  };
}

/** Undoes and redoes the strokes of one author. The other browsers show the same pixels. */
export async function stepHistory(page, pages, count, undone, done) {
  for (const [button, expected] of [
    ['#undo', undone],
    ['#redo', done],
  ]) {
    for (let step = 0; step < count; step++) {
      await page.locator(button).click();
      await waitRoomSaved(page);
    }
    for (const target of pages) await waitRoomPixels(target, expected);
    assert.equal(await page.locator(button).isDisabled(), true, `${button} stops at the strokes of its author`);
  }
}

/** A new tab of the same person, after the old one was killed. */
export async function reopenRoom(context, url, { content, serviceOrigin, errors }) {
  const page = await authorizedPage(context, url, content, serviceOrigin, errors, 'join-only');
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const saved = page.getByRole('dialog', { name: 'Saved shared projects' });
  await waitTabRelease(page);
  await saved.getByRole('button', { name: 'Reconnect and retry changes' }).click();
  await saved.waitFor({ state: 'hidden' });
  return page;
}

/** Undo and Redo of the last own stroke wait on the device like a stroke. */
export async function undoOffline(page, shown, waiting) {
  const count = (expected) =>
    page.waitForFunction((value) => window.paintAuthorized.status().pendingOperations === value, expected);
  await page.locator('#undo').click();
  await count(waiting + 1);
  await waitRoomPixels(page, shown, { changed: true });
  await page.locator('#redo').click();
  await count(waiting + 2);
  await waitRoomPixels(page, shown);
}
