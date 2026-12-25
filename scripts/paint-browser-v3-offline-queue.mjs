import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { authorizedPage, joinRoom, roomInvite, waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { captureStrokeRaster, expectedStrokeMerge, rasterDigest } from './paint-browser-stroke-merge.mjs';
import { drawOffline, goOffline, imagePoint, recordCommits, stepHistory } from './paint-browser-v3-offline-steps.mjs';
import { waitTabRelease } from './paint-browser-v3-offline-raster.mjs';
import { closeRoom, openV3EditRoom } from './paint-browser-v3-edit-steps.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const first = [
  { x: 14, y: 14 },
  { x: 26, y: 14 },
];
const more = [
  ['#2b9bd0', { x: 26, y: 16 }, { x: 44, y: 16 }],
  ['#27ae60', { x: 14, y: 40 }, { x: 26, y: 40 }],
];
const peerStroke = ['#d64135', { x: 66, y: 40 }, { x: 82, y: 40 }];

/** The connection drops while the pointer is down. The stroke goes on and stays. */
async function strokeThroughOutage(page) {
  await page.locator('[data-tool="brush"]').click();
  await page.locator('#color').fill('#8e44ad');
  await page.locator('#size').fill('20');
  await page.locator('#opacity').fill('100');
  const [from, to] = await Promise.all(first.map((point) => imagePoint(page, point)));
  const before = await digest(page);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, from.y, { steps: 4 });
  await goOffline(page);
  await page.mouse.move(to.x, to.y, { steps: 4 });
  await page.mouse.up();
  await page.waitForFunction(() => window.paintAuthorized.status().pendingOperations === 1);
  await waitRoomPixels(page, before, { changed: true });
}

/** 3 strokes without a connection, a killed tab and a peer stroke end in equal pixels everywhere. */
export async function verifyV3OfflineQueue(harness, url) {
  const room = await openV3EditRoom(harness, openV3RetouchProject, 2);
  const { owner, viewer } = room;
  let { editor } = room;
  const context = editor.context();
  const commits = await recordCommits(context, harness.serviceOrigin);
  try {
    for (const page of [editor, owner]) await select(page, retouchLayers.target);
    const before = await waitV3Generation(editor, 1);
    const baseline = await captureStrokeRaster(editor);
    await strokeThroughOutage(editor);
    for (const [index, stroke] of more.entries()) await drawOffline(editor, stroke, index + 2);
    const offline = await captureStrokeRaster(editor);
    assert.equal(commits.requests.length, 0, 'No request leaves the device while it is offline');
    assert.equal(await editor.locator('#undo').isDisabled(), true);
    assert.equal(await editor.locator('#layerAdd').isDisabled(), true, 'A new layer needs the confirmed project');
    assert.equal(await digest(owner), rasterDigest(baseline));

    await draw(owner, ...peerStroke);
    const online = await waitRoomPixels(viewer, rasterDigest(baseline), { changed: true });
    const peerOnly = await captureStrokeRaster(owner);
    assert.equal(rasterDigest(peerOnly), online);
    const expected = expectedStrokeMerge(baseline, offline, peerOnly);
    assert.equal(await digest(editor), rasterDigest(offline));

    await editor.close();
    await context.setOffline(false);
    const { content, serviceOrigin, errors } = harness;
    editor = await authorizedPage(context, url, content, serviceOrigin, errors, 'join-only');
    await editor.getByRole('button', { name: 'Saved shared projects' }).click();
    const saved = editor.getByRole('dialog', { name: 'Saved shared projects' });
    await waitTabRelease(editor);
    await saved.getByRole('button', { name: 'Reconnect and retry changes' }).click();
    await saved.waitFor({ state: 'hidden' });
    const after = await waitV3Generation(editor, 1);
    const fresh = await harness.client({ joinOnly: true });
    await joinRoom(fresh, await roomInvite(owner, 'viewer'), 'Fresh viewer');
    const pages = [editor, owner, viewer, fresh];
    for (const page of pages) await waitRoomPixels(page, expected);
    assert.equal(new Set(commits.requests.map(({ id }) => id)).size, 3);
    assert.equal(commits.requests.length, 3, 'One durable operation per stroke');
    assert.equal(after.operations, before.operations + 4);
    assert.equal(after.revision, before.revision + 4);
    await stepHistory(editor, pages, 3, online, expected);
    console.log(
      'V3 offline: a stroke through the outage and 2 more survive a killed tab, and join a peer stroke with equal pixels in 4 browsers',
    );
  } finally {
    await commits.stop();
    await closeRoom([editor, owner, viewer]);
  }
}
