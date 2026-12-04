import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';

async function pose(page: Page, x: number, y: number) {
  await page.waitForFunction(
    ([px, py]) =>
      Number((document.getElementById('precise-x') as HTMLInputElement)?.value) === px &&
      Number((document.getElementById('precise-y') as HTMLInputElement)?.value) === py,
    [x, y],
  );
}

async function peerSelection(owner: Page, peer: Page, x: number, y: number) {
  await pose(owner, x, y);
  const id = await owner.locator('#part-picker').inputValue();
  assert.ok(id);
  await selectPart(peer, id);
  await pose(peer, x, y);
}

export async function mechanicalSnapInput(owner: Page, peer: Page) {
  // Fit selection frames this 64 px motor at 3x; its centre is the canvas centre.
  const board = owner.locator('#board');
  const rect = await board.boundingBox();
  assert.ok(rect);
  const x = rect.x + rect.width / 2;
  const y = rect.y + rect.height / 2;
  console.log('Mechanical snap: click placement overrides the grid');
  await owner.locator('#grid-snap').selectOption('48');
  await owner.locator('[data-kind="gearSmall"]').click();
  await owner.mouse.move(x + 59 * 3, y);
  if (process.env.KINETIC_SCREENSHOT_DIR) {
    await owner.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
    await owner.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-mechanical-preview.png' });
  }
  await owner.mouse.click(x + 59 * 3, y);
  await peerSelection(owner, peer, 456, 300);
  assert.match((await peer.locator('#transmission-count').textContent()) ?? '', /^0 \//);
  console.log('Mechanical snap: pointer drag preserves exact mesh spacing');
  await owner.locator('#select').click();
  await owner.mouse.move(x + 56 * 3, y);
  await owner.mouse.down();
  await owner.mouse.move(x - 59 * 3, y, { steps: 6 });
  await owner.mouse.up();
  await peerSelection(owner, peer, 344, 300);
  console.log('Mechanical snap: disabled snapping preserves raw coordinates');
  await owner.locator('#mechanical-snap').uncheck();
  await owner.locator('#grid-snap').selectOption('0');
  await owner.mouse.move(x - 56 * 3, y);
  await owner.mouse.down();
  await owner.mouse.move(x - 59 * 3, y, { steps: 3 });
  await owner.mouse.up();
  await peerSelection(owner, peer, 341, 300);
  console.log('Mechanical snap: native library drag/drop');
  await owner.locator('#mechanical-snap').check();
  await owner.locator('#grid-snap').selectOption('48');
  await owner.locator('[data-kind="gearLarge"]').dragTo(board, {
    targetPosition: { x: rect.width / 2, y: rect.height / 2 - 83 * 3 },
  });
  const option = owner.locator('#part-picker option').filter({ hasText: 'Large gear' });
  await option.waitFor({ state: 'attached', timeout: 10000 });
  const dropped = await option.getAttribute('value');
  assert.ok(dropped);
  await selectPart(owner, dropped);
  const dropX = Number(await owner.locator('#precise-x').inputValue());
  const dropY = Number(await owner.locator('#precise-y').inputValue());
  console.log('Mechanical snap: dropped pose ' + JSON.stringify({ dropX, dropY, board: rect }));
  // Native DragEvent coordinates may round a half-pixel canvas centre. Assert the
  // exact mesh radius (within the three-decimal UI precision), not the pointer angle.
  assert.ok(Math.abs(dropX - 400) < 1 && Math.abs(dropY - 220) < 1, 'Drop remains beside the intended motor');
  assert.ok(Math.abs(Math.hypot(dropX - 400, dropY - 300) - 80) <= 0.002, 'Large gear meshes at an 80 px radius');
  await peerSelection(owner, peer, dropX, dropY);
  assert.equal(await peer.locator('#mechanical-snap').isChecked(), false);
  assert.match((await peer.locator('#transmission-count').textContent()) ?? '', /^0 \//);
  console.log('Mechanical snap: placement, drag/drop, disabled fallback and peer agreement passed');
}
