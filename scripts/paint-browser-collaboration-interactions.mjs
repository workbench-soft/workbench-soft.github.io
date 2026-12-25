import assert from 'node:assert/strict';
import { step } from './paint-browser-engine-steps.mjs';
import { pixel } from './paint-browser-move.mjs';
import {
  applyEncoded,
  digest,
  draw,
  exchange,
  exportEncoded,
  startStroke,
} from './paint-browser-collaboration-utils.mjs';

export async function verifySharedInteractions(first, second) {
  await first.locator('#save').click();
  assert.equal(await first.locator('#exportDialog').isVisible(), true);
  await draw(second, '#007788', { x: 200, y: 500 }, { x: 400, y: 500 });
  await applyEncoded(first, await exportEncoded(second));
  assert.deepEqual(await pixel(first, 300, 500), [0, 119, 136, 255], 'Remote pixels render while Export is open');
  assert.equal(await first.locator('#exportDialog').isVisible(), true, 'Remote projection preserves the dialog');
  await first.keyboard.press('Escape');
  await exchange(first, second);
  await step(verifySharedTouch, first, second);
  await verifyRoleDowngrade(first);
}

async function verifySharedTouch(first, second) {
  await first.locator('[data-tool="brush"]').click();
  const client = await first.context().newCDPSession(first);
  const box = await first.locator('#stage').boundingBox();
  const point = (x, y, id) => ({ x: box.x + (x * box.width) / 960, y: box.y + (y * box.height) / 600, id });
  let touching = false;
  try {
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(600, 300, 1)] });
    touching = true;
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [point(600, 300, 1), point(700, 350, 2)],
    });
    await draw(second, '#884400', { x: 200, y: 550 }, { x: 400, y: 550 });
    await applyEncoded(first, await exportEncoded(second));
    assert.deepEqual(await pixel(first, 300, 550), [255, 255, 255, 255], 'Remote pixels queue during touch navigation');
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    touching = false;
    assert.deepEqual(await pixel(first, 300, 550), [136, 68, 0, 255], 'Touch completion flushes queued remote pixels');
    await exchange(first, second);
  } finally {
    if (touching) await client.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await client.detach();
  }
}

async function verifyRoleDowngrade(first) {
  const before = await digest(first);
  const operations = await exportEncoded(first);
  await first.locator('[data-tool="brush"]').click();
  await startStroke(first, { x: 600, y: 100 }, { x: 700, y: 100 });
  await first.evaluate(() => window.paintCollaboration.setRole('viewer'));
  await first.mouse.up();
  assert.equal(await digest(first), before, 'Role downgrade cancels provisional pixels');
  assert.deepEqual(await exportEncoded(first), operations, 'Downgraded gesture never enters shared Yjs history');
  await first.evaluate(() => window.paintCollaboration.setRole('editor'));
}
