import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { joinRoom, roomInvite, shareRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { drag, pixel } from './paint-browser-move.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import {
  assertLockedRefused,
  assertRoomUntouched,
  assertSourceKept,
  assertViewerRefused,
  chooseRetouch,
  watchCommits,
} from './paint-browser-v3-retouch-guards.mjs';
import { openV3RetouchProject } from './paint-browser-v3-retouch-project.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const from = { x: 28, y: 24 };
const to = { x: 32, y: 24 };
const rasterBytes = 96 * 64 * 4;

/** Runs one retouch tool through a real local v3 room with an owner, an editor and a viewer. */
export async function verifyV3RetouchParity({ client, content, serviceOrigin, errors }, url, scenario) {
  const { name, tool, source, check, at = { x: 30, y: 24 } } = scenario;
  const settings = { strength: 100, ...scenario.settings };
  const owner = await client();
  const editor = await client({ joinOnly: true });
  const viewer = await client({ joinOnly: true });
  try {
    await openV3RetouchProject(owner);
    await shareRoom(owner, { expectedLayers: 2 });
    await joinRoom(editor, await roomInvite(owner, 'editor'), `Independent ${name} editor`);
    await joinRoom(viewer, await roomInvite(owner, 'viewer'), `Independent ${name} viewer`);
    const before = await waitV3Generation(owner, 1);
    const original = await digest(owner);
    await waitRoomPixels(editor, original);
    await waitRoomPixels(viewer, original);
    await assertViewerRefused(viewer, { tool, from, to }, original);

    const commits = watchCommits(owner);
    await assertLockedRefused(owner, { tool, settings, source }, before, original, commits);
    await chooseRetouch(owner, tool, settings);
    if (source) {
      await drag(owner, from, to);
      await assertRoomUntouched(owner, before, original, commits, 'A stroke without a source');
      await source(owner);
      await assertRoomUntouched(owner, before, original, commits, 'Choosing a source');
    }
    await owner.locator('#strength').fill('0');
    await drag(owner, from, to);
    await assertRoomUntouched(owner, before, original, commits, 'A zero-strength stroke');

    const sample = await pixel(owner, at.x, at.y);
    await owner.locator('#strength').fill(String(settings.strength));
    if (source) await source(owner);
    await drag(owner, from, to);
    await waitRoomSaved(owner);
    const edited = await waitRoomPixels(owner, original, { changed: true });
    await waitRoomPixels(editor, edited);
    await waitRoomPixels(viewer, edited);
    check(sample, await pixel(editor, at.x, at.y));
    const committed = await waitV3Generation(owner, 1);
    assert.equal(committed.revision, before.revision + 1);
    assert.equal(committed.operations, before.operations + 1);
    assert.equal(commits.length, 1, 'One stroke sends one write');
    assert.ok(commits[0] < rasterBytes / 2, `The write holds a bounded patch, got ${commits[0]} bytes`);
    assert.equal(await editor.locator('#undo').isDisabled(), true);

    await owner.locator('#undo').click();
    await waitRoomPixels(owner, original);
    await waitRoomPixels(editor, original);
    assert.equal(await owner.locator('#undo').isDisabled(), true, 'One stroke adds one author history entry');
    await owner.locator('#redo').click();
    await waitRoomPixels(owner, edited);
    await waitRoomPixels(editor, edited);

    await verifyV3OfflineRaster({
      editor,
      peer: owner,
      url,
      content,
      serviceOrigin,
      errors,
      async edit(page) {
        await chooseRetouch(page, tool, settings);
        if (source) await source(page);
        await drag(page, { x: 68, y: 24 }, { x: 72, y: 24 });
      },
    });
    if (source) await assertSourceKept(owner, commits, () => drag(owner, { x: 28, y: 42 }, { x: 32, y: 42 }));
    console.log(`V3 ${name}: one bounded operation, refusals, exact peer history and durable retry passed`);
  } finally {
    await Promise.all([editor, owner, viewer].map((page) => page.context().close()));
  }
}
