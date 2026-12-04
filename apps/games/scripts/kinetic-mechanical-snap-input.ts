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
  await peer.locator('#part-picker').selectOption(id);
  await pose(peer, x, y);
}

export async function mechanicalSnapInput(owner: Page, peer: Page) {
  // Fit selection frames this 64 px motor at 3x; its centre is the canvas centre.
  const board = owner.locator('#board');
  const rect = await board.boundingBox();
  assert.ok(rect);
  const x = rect.x + rect.width / 2;
  const y = rect.y + rect.height / 2;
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
  await owner.locator('#select').click();
  await owner.mouse.move(x + 56 * 3, y);
  await owner.mouse.down();
  await owner.mouse.move(x - 59 * 3, y, { steps: 6 });
  await owner.mouse.up();
  await peerSelection(owner, peer, 344, 300);
  await owner.locator('#mechanical-snap').uncheck();
  await owner.locator('#grid-snap').selectOption('0');
  await owner.mouse.move(x - 56 * 3, y);
  await owner.mouse.down();
  await owner.mouse.move(x - 59 * 3, y, { steps: 3 });
  await owner.mouse.up();
  await peerSelection(owner, peer, 341, 300);
  await owner.locator('#mechanical-snap').check();
  await owner.locator('#grid-snap').selectOption('48');
  await owner.locator('[data-kind="gearLarge"]').dragTo(board, {
    targetPosition: { x: rect.width / 2, y: rect.height / 2 - 83 * 3 },
  });
  await peerSelection(owner, peer, 400, 220);
  assert.equal(await peer.locator('#mechanical-snap').isChecked(), false);
  assert.match((await peer.locator('#transmission-count').textContent()) ?? '', /^0 \//);
}
