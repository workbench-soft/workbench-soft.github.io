import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Part } from '../src/shared/machine.ts';
import { fitCamera, projectPoint, sceneBounds } from '../src/kinetic/viewport-fit.ts';
import { closePanels, openPanel, paint } from './kinetic-panel-smoke-support.ts';

export const groupBox = (page: Page, id: string) =>
  page.locator('#group-selection input[type="checkbox"][data-part-id="' + id + '"]');

export async function openGroup(page: Page) {
  await openPanel(page, 'inspector');
  const disclosure = page.locator('#group-selection');
  if ((await disclosure.getAttribute('open')) === null) await disclosure.locator('summary').click();
}

export async function groupIds(page: Page) {
  return page.locator('#group-selection input:checked').evaluateAll((nodes) =>
    nodes
      .map((node) => node.getAttribute('data-part-id'))
      .filter((id): id is string => Boolean(id))
      .toSorted(),
  );
}

export async function expectGroup(page: Page, ids: string[]) {
  assert.deepEqual(await groupIds(page), ids.toSorted(), 'The public checkbox list reflects the selection');
  assert.match((await page.locator('#selection-count').textContent()) ?? '', new RegExp('\\b' + ids.length + '\\b'));
}

export async function selectGroup(page: Page, ids: string[]) {
  await openGroup(page);
  if (await page.locator('#clear-selection').isEnabled()) await page.locator('#clear-selection').click();
  for (const id of ids) await groupBox(page, id).check();
  await expectGroup(page, ids);
}

export async function resetGroupView(page: Page) {
  await closePanels(page);
  await page.locator('#select').click();
  await page.locator('#view-options').selectOption('reset-view');
  await paint(page);
}

// Public reset/fit controls and pure camera geometry locate native pointer input;
// no editor state, injected events or synthetic selection is read or written.
export async function groupPoint(page: Page, point: { x: number; y: number }, orbit = false, fitted?: Part[]) {
  const rect = await page.locator('#board').boundingBox();
  assert.ok(rect);
  const view = orbit ? { yaw: 0.32, pitch: 0.38 } : undefined;
  const camera = fitCamera(sceneBounds(fitted ?? [], [], view), rect.width, rect.height, fitted ? 3 : 1);
  const projected = projectPoint(point, view);
  return { x: rect.x + camera.ox + projected.x * camera.scale, y: rect.y + camera.oy + projected.y * camera.scale };
}

export async function dragGroup(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
  shift = false,
) {
  if (shift) await page.keyboard.down('Shift');
  try {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 6 });
    await page.mouse.up();
  } finally {
    if (shift) await page.keyboard.up('Shift');
  }
}

export async function groupShot(page: Page, name: string) {
  if (process.env.KINETIC_SCREENSHOT_DIR)
    await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-group-' + name + '.png' });
}
