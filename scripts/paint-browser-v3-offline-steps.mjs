import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';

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

/** Keeps the body of each commit request. A lost reply reaches the service, but not the page. */
export async function recordCommits(context, serviceOrigin) {
  const route = serviceOrigin + '/v1/rooms/*/commits';
  const requests = [];
  let lost = 0;
  await context.route(route, async (request) => {
    if (request.request().method() !== 'POST') return request.continue();
    const body = request.request().postData();
    requests.push({ id: JSON.parse(body).id, body });
    if (!lost) return request.continue();
    lost--;
    await request.fetch();
    return request.abort('failed');
  });
  return {
    requests,
    loseReply: () => void lost++,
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
