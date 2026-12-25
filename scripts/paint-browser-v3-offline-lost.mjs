import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { captureStrokeRaster, expectedStrokeMerge, rasterDigest } from './paint-browser-stroke-merge.mjs';
import { recordCommits, reopenRoom, stepHistory } from './paint-browser-v3-offline-steps.mjs';
import { closeRoom, openV3EditRoom } from './paint-browser-v3-edit-steps.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const lost = ['#2b9bd0', { x: 14, y: 14 }, { x: 40, y: 14 }];
const peerStroke = ['#d64135', { x: 66, y: 40 }, { x: 82, y: 40 }];

/** A request that was lost on its way joins a peer stroke on other pixels of the same layer. */
export async function verifyV3LostStroke(harness, url) {
  const room = await openV3EditRoom(harness, openV3RetouchProject, 2);
  const { owner, viewer } = room;
  let { editor } = room;
  const context = editor.context();
  const commits = await recordCommits(context, harness.serviceOrigin);
  try {
    for (const page of [editor, owner]) await select(page, retouchLayers.target);
    const before = await waitV3Generation(editor, 1);
    const baseline = await captureStrokeRaster(editor);
    commits.cut(true);
    await draw(editor, ...lost);
    await editor.waitForFunction(() => {
      const state = window.paintAuthorized.status();
      return state.connection === 'offline' && state.pendingOperations === 1;
    });
    const offline = await captureStrokeRaster(editor);
    await editor.close();
    await draw(owner, ...peerStroke);
    const online = await waitRoomPixels(viewer, rasterDigest(baseline), { changed: true });
    const peerOnly = await captureStrokeRaster(owner);
    assert.equal(await digest(owner), online);
    const expected = expectedStrokeMerge(baseline, offline, peerOnly);

    commits.cut(false);
    editor = await reopenRoom(context, url, harness);
    const after = await waitV3Generation(editor, 1);
    const pages = [editor, owner, viewer];
    for (const page of pages) await waitRoomPixels(page, expected);
    assert.equal(new Set(commits.requests.map(({ id }) => id)).size, 1, 'The stroke keeps its ID');
    assert.equal(after.operations, before.operations + 2);
    assert.equal(after.revision, before.revision + 2);
    await stepHistory(editor, pages, 1, online, expected);
    console.log(
      'V3 lost stroke: a request that never arrived joins a peer stroke, with one operation and exact history',
    );
  } finally {
    await commits.stop();
    await closeRoom([editor, owner, viewer]);
  }
}
