import assert from 'node:assert/strict';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { rowNamed } from './paint-browser-collaboration-layer-utils.mjs';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-move.mjs';
import { retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

export async function chooseRetouch(page, tool, { strength, size = 14, amount = 'strength' }) {
  await page.locator(`[data-tool="${tool}"]`).click();
  // Only the first pick loads the tools. A later pick shows its own hint at once.
  await page.waitForFunction(() => !document.getElementById('status').textContent.startsWith('Loading retouch tools'));
  assert.equal(await page.locator(`[data-tool="${tool}"]`).getAttribute('aria-pressed'), 'true');
  await page.locator('#size').fill(String(size));
  await page.locator('#feather').fill('50');
  await page.locator('#' + amount).fill(String(strength));
}

export async function zeroStrengthStroke(page, stroke, strength) {
  await page.locator('#strength').fill('0');
  await stroke();
  await page.locator('#strength').fill(String(strength));
}

/** Counts the room writes a page sends, with the size of each body. */
export function watchCommits(page) {
  const sizes = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && /\/v1\/rooms\/[^/]+\/commits$/.test(new URL(request.url()).pathname))
      sizes.push(request.postData().length);
  });
  return sizes;
}

export async function assertRoomUntouched(page, before, pixels, commits, reason) {
  await waitRoomSaved(page);
  assert.equal(await digest(page), pixels, reason + ' keeps the pixels');
  const { revision, operations } = await waitV3Generation(page, 1);
  assert.deepEqual({ revision, operations }, { revision: before.revision, operations: before.operations }, reason);
  assert.equal(commits.length, 0, reason + ' sends no write');
  assert.equal(await page.locator('#undo').isDisabled(), true, reason + ' adds no history');
}

export async function assertViewerRefused(viewer, { tool, from, to }, pixels) {
  const commits = watchCommits(viewer);
  const button = viewer.locator(`[data-tool="${tool}"]`);
  await button.click();
  assert.equal(await button.getAttribute('aria-pressed'), 'false');
  await drag(viewer, from, to);
  assert.equal(await digest(viewer), pixels, 'The viewer cannot retouch the shared raster');
  assert.equal(commits.length, 0);
}

export async function assertLockedRefused(page, { tool, settings, source }, before, pixels, commits) {
  await rowNamed(page, retouchLayers.locked).locator('.layer-select').click();
  await chooseRetouch(page, tool, settings);
  if (source) await source(page);
  await drag(page, { x: 26, y: 58 }, { x: 36, y: 58 });
  await assertRoomUntouched(page, before, pixels, commits, 'A stroke on a locked layer');
  await rowNamed(page, retouchLayers.target).locator('.layer-select').click();
}

/** The picked source outlives the author's stroke, Undo, Redo and a peer edit. */
export async function assertSourceKept(page, commits, stroke) {
  assert.equal(await page.locator('#cloneAnchor').isVisible(), true, 'The room keeps the picked source');
  const before = { sent: commits.length, pixels: await digest(page) };
  await stroke();
  await waitRoomPixels(page, before.pixels, { changed: true });
  await waitRoomSaved(page);
  assert.equal(commits.length, before.sent + 1, 'The next stroke needs no new source');
}
