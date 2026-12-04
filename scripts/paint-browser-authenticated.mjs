import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startPaintServer } from './paint-browser-server.mjs';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { joinRoom, roomInvite, shareRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { verifyAuthorizedOffline } from './paint-browser-authenticated-offline.mjs';
import { verifyAuthorizedRevocation, verifyAuthorizedViewer } from './paint-browser-authenticated-access.mjs';
import { verifyAuthorizedPresence } from './paint-browser-authenticated-presence.mjs';
import { drag } from './paint-browser-move.mjs';
import { authenticatedHarness } from './paint-browser-authenticated-harness.mjs';
import { verifyVersionedPaint } from './paint-browser-versioned.mjs';

export async function verifyAuthenticatedPaint(browser, url) {
  const harness = await authenticatedHarness(browser, url);
  const { service, serviceOrigin, content, contexts, errors, observed, metrics, client } = harness;
  let phase = 'startup';
  try {
    const owner = await client();
    await draw(owner, '#643d99', { x: 110, y: 70 }, { x: 210, y: 90 });
    phase = 'share';
    await shareRoom(owner);
    const editorInvite = await roomInvite(owner, 'editor');
    const editor = await client();
    phase = 'join';
    await joinRoom(editor, editorInvite, 'Editor');
    await waitRoomPixels(editor, await digest(owner));
    phase = 'authenticated presence';
    await verifyAuthorizedPresence(owner, editor, observed);
    phase = 'live commits';
    await draw(owner, '#cc462a', { x: 180, y: 160 }, { x: 340, y: 190 });
    await waitRoomSaved(owner);
    await waitRoomPixels(editor, await digest(owner));
    await draw(editor, '#2457c0', { x: 470, y: 240 }, { x: 630, y: 260 });
    await waitRoomSaved(editor);
    await waitRoomPixels(owner, await digest(editor));
    phase = 'default-canvas fill';
    await owner.locator('[data-tool="fill"]').click();
    await owner.locator('#color').fill('#e8edf4');
    await owner.locator('#tolerance').fill('0');
    await owner.locator('#contiguous').check();
    await owner.locator('#opacity').fill('100');
    await drag(owner, { x: 850, y: 500 }, { x: 850, y: 500 });
    await owner.waitForFunction(() => {
      const pixel = document.querySelector('#image').getContext('2d').getImageData(850, 500, 1, 1).data;
      return pixel[0] === 232 && pixel[1] === 237 && pixel[2] === 244;
    });
    await waitRoomSaved(owner);
    await waitRoomPixels(editor, await digest(owner));
    assert.ok(metrics.largestCommit > 2_800_000, 'Default-canvas fill crosses the former 2MiB binary update boundary');
    const futureInvite = await roomInvite(owner, 'viewer');
    phase = 'offline reload';
    const expected = await verifyAuthorizedOffline({ owner, editor, service, serviceOrigin, content });
    phase = 'revocation and export-only recovery';
    await verifyAuthorizedRevocation({ owner, editor, content, serviceOrigin, expected });
    phase = 'all clients closed and service restarted';
    await Promise.all(contexts.splice(0).map((context) => context.close()));
    await service.restart();
    const fresh = await client();
    assert.deepEqual(await fresh.evaluate(() => window.paintAuthorized.records()), []);
    await joinRoom(fresh, futureInvite, 'Fresh viewer');
    await waitRoomPixels(fresh, expected);
    assert.equal(await fresh.evaluate(() => window.paintAuthorized.status().role), 'viewer');
    await verifyAuthorizedViewer(fresh);
    assert.deepEqual(errors, [], 'Authenticated collaboration has no uncaught browser errors');
    console.log(
      'Authenticated Paint: UI share/join, private assets, authoritative presence, large fill, durable edits, editable offline reload/FIFO replay, revocation/export-only recovery/no replay, all-client closure, restart and fresh-device viewer restore passed',
    );
  } catch (error) {
    throw new Error('Authenticated Paint failed during ' + phase + (errors.length ? ': ' + errors.join('; ') : ''), {
      cause: error,
    });
  } finally {
    await harness.dispose();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  const { chromium } = require('playwright');
  const { server, url } = await startPaintServer();
  const browser = await chromium.launch({ headless: true });
  try {
    await verifyAuthenticatedPaint(browser, url);
    await verifyVersionedPaint(browser, url);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
