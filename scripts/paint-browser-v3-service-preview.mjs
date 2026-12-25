import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { closeRoom, openV3EditRoom } from './paint-browser-v3-edit-steps.mjs';
import { openV3RetouchProject, retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const tools = ['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn', 'clone'];
const path = [24, 32, 40, 48].map((x) => ({ x, y: 40 }));

async function pointer(page, point) {
  const box = await page.locator('#stage').boundingBox();
  await page.mouse.move(box.x + (point.x * box.width) / 96, box.y + (point.y * box.height) / 64, { steps: 4 });
}

/** Counts the marks a peer sees in the middle of the path, away from the cursor and its name. */
const waitPreview = (page, shown) =>
  page.waitForFunction(
    ({ point, shown }) => {
      const overlay = document.querySelector('.shared-presence-overlay');
      if (!overlay || overlay.hidden) return !shown;
      const stage = document.querySelector('#stage').getBoundingClientRect();
      const box = overlay.getBoundingClientRect();
      const x = Math.round(stage.x - box.x + (point.x * stage.width) / 96);
      const y = Math.round(stage.y - box.y + (point.y * stage.height) / 64);
      const { data } = overlay.getContext('2d').getImageData(x - 1, y - 1, 3, 3);
      return data.some((value, i) => i % 4 === 3 && value > 0) === shown;
    },
    { point: { x: 30, y: 40 }, shown },
  );

/** Peers follow a retouch stroke while the pen is down. The preview is not saved and goes away at the end. */
export async function verifyV3ServicePreview(harness) {
  const room = await openV3EditRoom(harness, openV3RetouchProject, 2);
  const { owner, editor, viewer } = room;
  try {
    await select(editor, retouchLayers.target);
    for (const tool of tools) {
      await editor.locator(`[data-tool="${tool}"]`).click();
      if (tool === 'healing' || tool === 'clone') {
        await editor.locator('#sample').click();
        await pointer(editor, { x: 60, y: 20 });
        await editor.mouse.down();
        await editor.mouse.up();
      }
      const { revision } = await waitV3Generation(editor, 1);
      const before = await digest(owner);
      await pointer(editor, path[0]);
      await editor.mouse.down();
      for (const point of path.slice(1)) await pointer(editor, point);
      for (const peer of [owner, viewer]) await waitPreview(peer, true);
      assert.equal(await digest(owner), before, `A ${tool} preview does not touch the artwork`);
      assert.equal((await waitV3Generation(owner, 1)).revision, revision, `A ${tool} preview is not saved`);
      await editor.mouse.up();
      for (const peer of [owner, viewer]) await waitPreview(peer, false);
      await waitRoomSaved(editor);
      const pixels = await digest(editor);
      for (const peer of [owner, viewer]) await waitRoomPixels(peer, pixels);
    }
    console.log('V3 preview: peers see each retouch stroke while it is drawn, and it is not saved');
  } finally {
    await closeRoom([editor, owner, viewer]);
  }
}
