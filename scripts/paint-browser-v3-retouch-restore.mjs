import assert from 'node:assert/strict';
import { authorizedPage, joinRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { rowNamed } from './paint-browser-collaboration-layer-utils.mjs';
import { drag } from './paint-browser-move.mjs';
import { savedLayers } from './paint-browser-v3-retouch-files.mjs';
import { chooseRetouch } from './paint-browser-v3-retouch-guards.mjs';
import { retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

/**
 * A second browser process with an empty profile restores the room from the restarted service alone.
 * This is local evidence. It does not replace a physical device.
 */
export async function verifyRetouchFreshProfile(browser, url, harness, { invitation, pixels, room, layers }) {
  const { contexts, content, errors, service, serviceOrigin } = harness;
  // No earlier browser may answer for the service, so all of them close before the restart.
  await Promise.all(contexts.splice(0).map((context) => context.close()));
  await service.restart();
  const fresh = await browser.browserType().launch();
  try {
    const context = await fresh.newContext({
      viewport: { width: 1280, height: 900 },
      acceptDownloads: true,
      serviceWorkers: 'block',
    });
    await context.route('https://paint-sync.workbench-soft.com/**', (route) => route.abort());
    const page = await authorizedPage(context, url, content, serviceOrigin, errors, 'join-only');
    const known = await page.evaluate(() => window.paintAuthorized.invoke('shared-room-controls', 'recoveries'));
    assert.deepEqual(known, [], 'The new profile knows no room');
    await joinRoom(page, invitation, 'Fresh profile editor');
    const restored = await waitV3Generation(page, 1);
    assert.equal(restored.operations, room.operations);
    assert.deepEqual(restored.layers, room.layers);
    assert.notEqual(restored.memberId, room.memberId, 'The new profile is a member of its own');
    await waitRoomPixels(page, pixels);
    assert.deepEqual((await savedLayers(page)).layers, layers, 'Each layer keeps its pixels and settings');

    await rowNamed(page, retouchLayers.target).locator('.layer-select').click();
    await chooseRetouch(page, 'burn', { strength: 100 });
    await drag(page, { x: 48, y: 36 }, { x: 54, y: 36 });
    await waitRoomPixels(page, pixels, { changed: true });
    await waitRoomSaved(page);
    assert.equal((await waitV3Generation(page, 1)).operations, room.operations + 1, 'The new profile paints on');
    await page.locator('#undo').click();
    await waitRoomPixels(page, pixels);
    await waitRoomSaved(page);
  } finally {
    await fresh.close();
  }
}
