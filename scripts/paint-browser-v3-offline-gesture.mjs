import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { drawOffline, goOffline, imagePoint, stepHistory } from './paint-browser-v3-offline-steps.mjs';
import { closeRoom, openV3EditRoom } from './paint-browser-v3-edit-steps.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const peerStroke = ['#d64135', { x: 66, y: 40 }, { x: 82, y: 40 }];
const waiting = ['#27ae60', { x: 14, y: 40 }, { x: 26, y: 40 }];

/** Runs the work while the pointer is down in the middle of a stroke. */
async function duringStroke(page, y, work) {
  await page.locator('[data-tool="brush"]').click();
  await page.locator('#color').fill('#8e44ad');
  await page.locator('#size').fill('10');
  const from = await imagePoint(page, { x: 14, y });
  const to = await imagePoint(page, { x: 34, y });
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, from.y, { steps: 4 });
  await work();
  await page.mouse.move(to.x, to.y, { steps: 4 });
  await page.mouse.up();
}

/** A peer change or a returning connection doesn't break the stroke that a person draws. */
export async function verifyV3StrokeUnderWay(harness) {
  const { owner, editor, viewer } = await openV3EditRoom(harness, openV3RetouchProject, 2);
  const pages = [owner, editor, viewer];
  try {
    for (const page of [editor, owner]) await select(page, retouchLayers.target);
    const before = await waitV3Generation(editor, 1);
    const blank = await digest(editor);
    let online;
    await duringStroke(editor, 10, async () => {
      await draw(owner, ...peerStroke);
      online = await waitRoomPixels(viewer, blank, { changed: true });
    });
    const both = await waitRoomPixels(viewer, online, { changed: true });
    const after = await waitV3Generation(editor, 1);
    assert.equal(after.operations, before.operations + 2, 'The stroke and the peer stroke are saved');
    await stepHistory(editor, pages, 1, online, both);

    const { revision } = await waitV3Generation(editor, 1);
    await goOffline(editor);
    await drawOffline(editor, waiting, 1);
    await duringStroke(editor, 25, async () => {
      await editor.context().setOffline(false);
      await waitRoomPixels(viewer, both, { changed: true });
    });
    const last = await waitV3Generation(editor, 1);
    assert.equal(last.revision, revision + 2, 'The waiting stroke and the one under way are saved');
    const final = await digest(editor);
    for (const page of pages) await waitRoomPixels(page, final);
    await stepHistory(editor, pages, 3, online, final);
    console.log('V3 stroke under way: a peer change and a returning connection leave it whole, with equal pixels');
  } finally {
    await closeRoom(pages);
  }
}
