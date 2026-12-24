import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import {
  authorizedPage,
  roomInvite,
  shareRoom,
  waitRoomPixels,
  waitRoomSaved,
} from './paint-browser-authenticated-ui.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { waitTabRelease } from './paint-browser-v3-offline-raster.mjs';
import { exportedPixels, savedLayers, watchRoomWrites } from './paint-browser-v3-retouch-files.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { verifyRetouchFreshProfile } from './paint-browser-v3-retouch-restore.mjs';
import { paintEveryRetouchTool } from './paint-browser-v3-retouch-strokes.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';
import { versionedHarness } from './paint-browser-versioned-harness.mjs';

async function reopenRoom(page, { url, content, serviceOrigin, errors }) {
  const context = page.context();
  await page.close();
  const reopened = await authorizedPage(context, url, content, serviceOrigin, errors, 'join-only');
  const writes = watchRoomWrites(reopened);
  await reopened.getByRole('button', { name: 'Saved shared projects' }).click();
  const saved = reopened.getByRole('dialog', { name: 'Saved shared projects' });
  await waitTabRelease(reopened);
  await saved.getByRole('button', { name: 'Reconnect to project' }).click();
  await saved.waitFor({ state: 'hidden' });
  return { page: reopened, writes };
}

/** A room with a stroke of every retouch tool saves, reopens, exports and restores with exact pixels. */
export async function verifyV3RetouchPersistence(browser, url) {
  const harness = await versionedHarness(browser, url, true);
  const { client, errors } = harness;
  let phase = 'open and share';
  try {
    const owner = await client();
    await openV3RetouchProject(owner);
    const original = await savedLayers(owner);
    await shareRoom(owner, { expectedLayers: 2 });
    phase = 'strokes';
    const strokes = await paintEveryRetouchTool(owner);
    const pixels = await digest(owner);
    const room = await waitV3Generation(owner, 1);
    assert.equal(room.operations, strokes, 'Each tool adds one operation');
    const invitation = await roomInvite(owner, 'editor');

    phase = 'reopen';
    const { page: reopened, writes } = await reopenRoom(owner, { ...harness, url });
    await waitRoomPixels(reopened, pixels);
    phase = 'save and export';
    const saved = await savedLayers(reopened);
    const base = (layers) => layers.find(({ name }) => name === retouchLayers.locked);
    assert.deepEqual(base(saved.layers), base(original.layers), 'The locked layer keeps its pixels and settings');
    assert.deepEqual(
      saved.layers.map((layer) => ({ ...layer, pixels: '' })),
      original.layers.map((layer) => ({ ...layer, pixels: '' })),
      'The retouched layer keeps its settings',
    );
    assert.equal(await exportedPixels(reopened), pixels, 'The exported PNG holds the room pixels');
    await waitRoomSaved(reopened);
    assert.deepEqual(await waitV3Generation(reopened, 1), room, 'Reading the room leaves it unchanged');
    assert.deepEqual(writes, [], 'Reopen, save and export send no room write');

    phase = 'open the saved file';
    const local = await client({ joinOnly: true });
    await openCombinedProject(local, saved.file);
    await waitRoomPixels(local, pixels);
    assert.deepEqual((await savedLayers(local)).layers, saved.layers);

    phase = 'fresh profile after a service restart';
    await verifyRetouchFreshProfile(browser, url, harness, { invitation, pixels, room, layers: saved.layers });
    assert.deepEqual(errors, [], 'Retouch persistence has no uncaught browser errors');
    console.log(`V3 retouch persistence: ${strokes} tools reopen, save, export and restore with exact pixels`);
  } catch (error) {
    throw new Error(`V3 retouch persistence failed during ${phase}: ${errors.join('; ')}`, { cause: error });
  } finally {
    await harness.dispose();
  }
}
