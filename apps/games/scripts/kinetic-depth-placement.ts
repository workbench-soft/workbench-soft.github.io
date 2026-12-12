import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { aimCamera, makeCamera } from '../src/kinetic/spatial/views.ts';
import { toScreen } from '../src/kinetic/spatial/overlay-2d.ts';
import { closePanels, openPanel, paint } from './kinetic-panel-smoke-support.ts';

const partIds = (page: Page) =>
  page
    .locator('#part-picker option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));

// The diagonal-ramp lesson has clear floor at (360, 620, 100), away from
// the locked ball, cup and stops. Use the actual top-view projection on
// each viewport instead of an arbitrary screen centre after another mission.
export async function placeRamp(page: Page, kind: string, touch: boolean) {
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await page.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  await page.locator('#spatial-view').selectOption('top');
  const before = await partIds(page);
  await openPanel(page, 'library');
  const tile = page.locator('[data-kind="' + kind + '"]');
  await (touch ? tile.tap() : tile.click());
  await closePanels(page);
  await paint(page);
  const board = page.locator('#board');
  const box = await board.boundingBox();
  assert.ok(box);
  const camera = makeCamera('top');
  aimCamera(camera, {
    view: 'top',
    width: box.width,
    height: box.height,
    scale: 0.8,
    target: [480, 500, 0],
    yaw: 0,
    pitch: 0,
  });
  const { x, y, visible } = toScreen(camera, [360, 620, 100], box.width, box.height);
  assert.ok(visible && x > 0 && x < box.width && y > 0 && y < box.height, 'Clear floor target fits the board');
  try {
    // Locator actions verify that the board, rather than an overlay, receives input.
    await (touch ? board.tap({ position: { x, y } }) : board.click({ position: { x, y } }));
    await page.waitForFunction((old) => document.querySelectorAll('#part-picker option').length > old, before.length);
  } catch (error) {
    console.error(
      'Spatial ramp placement failed:',
      JSON.stringify({
        touch,
        position: { x, y },
        notice: await page.locator('#notice').textContent(),
        save: await page.locator('#save-status').textContent(),
        parts: await partIds(page),
      }),
    );
    throw error;
  }
  const id = (await partIds(page)).find((candidate) => !before.includes(candidate));
  assert.ok(id, 'The pressed ramp joins the scene');
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  return id;
}
