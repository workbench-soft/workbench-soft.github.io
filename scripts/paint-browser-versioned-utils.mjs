import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';

export async function source(page) {
  await page.waitForFunction(
    async () => {
      try {
        window.paintVersionedSource = await window.paintAuthorized.source();
        return true;
      } catch {
        return false;
      }
    },
    undefined,
    { timeout: 20000, polling: 100 },
  );
  return page.evaluate(() => window.paintVersionedSource);
}
export const snapshot = (page, which) => page.evaluate((value) => window.paintAuthorized.document(value), which);
export const row = (page, name) =>
  page.locator('#layerList .layer-row').filter({
    has: page
      .locator('.layer-select span')
      .filter({ hasText: new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }),
  });
export const select = (page, name) => row(page, name).locator('.layer-select').click();
export async function settled(owner, peer) {
  await waitRoomSaved(owner);
  if (peer) {
    await waitRoomSaved(peer);
    await waitRoomPixels(peer, await digest(owner));
  }
}
export async function sameSource(first, second) {
  const a = await source(first),
    { epoch, revision } = await snapshot(first, 'confirmed');
  // A peer's saved revision can precede an incoming update's asset staging.
  try {
    await second.waitForFunction(
      async ({ expected, epoch, revision }) => {
        const canonical = (value) =>
          JSON.stringify(value, (_key, item) =>
            item && typeof item === 'object' && !Array.isArray(item)
              ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
              : item,
          );
        try {
          const current = await window.paintAuthorized.document('confirmed');
          window.paintVersionedSourceCheckpoint = { epoch: current.epoch, revision: current.revision };
          window.paintVersionedSource = await window.paintAuthorized.source();
          return (
            current.epoch === epoch &&
            current.revision >= revision &&
            canonical(window.paintVersionedSource) === canonical(expected)
          );
        } catch {
          return false;
        }
      },
      { expected: a, epoch, revision },
      { timeout: 20000, polling: 100 },
    );
  } catch (error) {
    const last = await second.evaluate(() => ({
      source: window.paintVersionedSource,
      checkpoint: window.paintVersionedSourceCheckpoint,
    }));
    assert.deepEqual(
      { source: last.source, epoch: last.checkpoint?.epoch, received: last.checkpoint?.revision >= revision },
      { source: a, epoch, received: true },
      `Peer source did not converge by the deadline: expected revision >= ${revision}, last ${last.checkpoint?.revision}`,
    );
    throw error;
  }
  const b = await second.evaluate(() => window.paintVersionedSource);
  assert.deepEqual(b, a, 'Pixels, stable layer order and editable metadata match on independent engines');
  return a;
}
export async function rename(page, name) {
  await page.locator('#layerRename').click();
  const dialog = page.getByRole('dialog', { name: 'Rename layer' });
  await dialog.getByRole('textbox', { name: 'Layer name' }).fill(name);
  await dialog.getByRole('button', { name: 'Rename', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
}
export async function reloadShared(page, content, serviceOrigin) {
  await page.reload();
  await page.locator('#layerList .layer-row').waitFor();
  await page.addScriptTag({ content });
  await page.evaluate((origin) => window.paintAuthorized.install(origin), serviceOrigin);
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const dialog = page.getByRole('dialog', { name: 'Saved shared projects' });
  await dialog.getByRole('button', { name: /^Reconnect (?:and retry changes|to project)$/ }).click();
  await dialog.waitFor({ state: 'hidden' });
  await waitRoomSaved(page);
}
