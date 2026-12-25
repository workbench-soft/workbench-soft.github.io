import assert from 'node:assert/strict';
import { pixel } from './paint-browser-move.mjs';
import {
  applyEncoded,
  digest,
  draw,
  exchange,
  exportEncoded,
  startStroke,
} from './paint-browser-collaboration-utils.mjs';

export async function verifySharedEditing(first, second) {
  await draw(first, '#ff0000', { x: 200, y: 200 }, { x: 350, y: 200 });
  await exchange(first, second);
  await draw(second, '#0000ff', { x: 300, y: 200 }, { x: 500, y: 200 });
  await exchange(first, second);
  assert.deepEqual(await pixel(first, 320, 200), [0, 0, 255, 255], 'Later overlapping peer stroke wins');
  await first.locator('#undo').click();
  await exchange(first, second);
  assert.deepEqual(await pixel(second, 220, 200), [255, 255, 255, 255], 'Undo removes only the local stroke');
  assert.deepEqual(await pixel(second, 400, 200), [0, 0, 255, 255], 'Undo preserves the peer stroke');
  await first.locator('#redo').click();
  await exchange(first, second);
  assert.deepEqual(await pixel(second, 220, 200), [255, 0, 0, 255]);

  await draw(second, '#000000', { x: 400, y: 190 }, { x: 400, y: 210 }, 'eraser');
  await exchange(first, second);
  assert.deepEqual(await pixel(first, 400, 200), [0, 0, 0, 0], 'Shared eraser preserves transparent pixels');
  await second.locator('#undo').click();
  await exchange(first, second);
  assert.deepEqual(await pixel(first, 400, 200), [0, 0, 255, 255]);
  await second.locator('#redo').click();
  await exchange(first, second);
  assert.deepEqual(await pixel(first, 400, 200), [0, 0, 0, 0]);

  // Deliberately interrupt delivery while both real engines edit the same Yjs history.
  await draw(first, '#00ff00', { x: 200, y: 300 }, { x: 350, y: 300 });
  await draw(second, '#ff00ff', { x: 300, y: 300 }, { x: 500, y: 300 });
  assert.notEqual(await digest(first), await digest(second), 'Disconnected local edits initially differ');
  await exchange(first, second);
  assert.deepEqual(await pixel(first, 220, 300), [0, 255, 0, 255]);
  assert.deepEqual(await pixel(first, 480, 300), [255, 0, 255, 255]);
  const converged = await digest(first);
  await exchange(first, second);
  assert.equal(await digest(first), converged, 'Duplicate reconnect delivery is idempotent');

  await first.locator('[data-tool="brush"]').click();
  await first.locator('#color').fill('#ffaa00');
  // Firefox has one mouse for all windows, so the second editor draws before the first presses.
  await draw(second, '#008800', { x: 200, y: 450 }, { x: 400, y: 450 });
  const remote = await exportEncoded(second);
  await startStroke(first, { x: 200, y: 400 }, { x: 400, y: 400 });
  await applyEncoded(first, remote);
  assert.deepEqual(await pixel(first, 300, 450), [255, 255, 255, 255], 'Remote projection waits for active gesture');
  await first.mouse.up();
  await exchange(first, second);
  assert.deepEqual(await pixel(first, 300, 450), [0, 136, 0, 255], 'Queued remote pixels render after commit');
  assert.deepEqual(await pixel(second, 300, 400), [255, 170, 0, 255]);
}
