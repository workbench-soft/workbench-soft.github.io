import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { VIEW_KEY } from '../src/kinetic/view-preferences.ts';

export async function orbitGestureSmoke(page: Page) {
  const board = page.locator('#board');
  const compass = page.locator('#orbit');
  const view = page.locator('#view-options');
  const bounds = (await board.boundingBox())!;
  const button = (await compass.boundingBox())!;
  const x = bounds.x + bounds.width * 0.5;
  const y = bounds.y + bounds.height * 0.5;
  const cursor = () => board.evaluate((canvas) => getComputedStyle(canvas).cursor);
  const saved = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').yaw as number | undefined, VIEW_KEY);
  const waitForRotation = (previous: number | undefined) =>
    page.waitForFunction(
      ({ key, previousYaw }) => {
        const camera = JSON.parse(localStorage.getItem(key) ?? '{}');
        return typeof camera.yaw === 'number' && camera.yaw !== previousYaw;
      },
      { key: VIEW_KEY, previousYaw: previous },
    );

  await page.locator('#pan').click();
  await waitForRotation(undefined);
  assert.equal(await cursor(), 'grab');
  const compassX = button.x + button.width / 2;
  const compassY = button.y + button.height / 2;
  await page.mouse.move(compassX, compassY);
  const before = await saved();
  await page.mouse.down();
  assert.match(await cursor(), /^url\(/);
  await page.mouse.move(compassX - 42, compassY + 40, { steps: 8 });
  await page.mouse.up();
  await waitForRotation(before);
  assert.equal(await cursor(), 'grab');
  assert.equal(await page.locator('#pan').getAttribute('aria-pressed'), 'true');
  const afterCompass = await saved();

  await page.mouse.move(x - 40, y);
  await page.mouse.down();
  assert.equal(await cursor(), 'grabbing');
  await page.mouse.move(x, y, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  assert.equal(await saved(), afterCompass, 'Pan after rotation does not rotate the camera');

  await page.keyboard.down('Space');
  assert.equal(await cursor(), 'default');
  await page.waitForTimeout(300);
  await page.keyboard.up('Space');
  assert.equal(await cursor(), 'grab');
  await page.locator('#select').click();
  await board.focus();
  await page.keyboard.down('Space');
  assert.equal(await cursor(), 'grab');
  await page.waitForTimeout(300);
  await page.keyboard.up('Space');
  assert.equal(await cursor(), 'default');

  await page.mouse.move(x, y);
  await page.keyboard.down('Alt');
  assert.match(await cursor(), /^url\(/);
  await page.mouse.down();
  await page.mouse.move(x + 35, y - 25, { steps: 5 });
  await page.keyboard.up('Alt');
  assert.equal(await cursor(), 'default');
  await waitForRotation(afterCompass);
  // Let the debounced keyup save finish before taking the reference angle.
  await page.waitForTimeout(850);
  const afterKeyboard = await saved();
  await page.mouse.move(x + 65, y - 25, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  assert.equal(await saved(), afterKeyboard, 'Releasing Alt or Option ends rotation even while the mouse stays down');

  await page.mouse.move(x, y);
  await page.mouse.down({ button: 'middle' });
  assert.match(await cursor(), /^url\(/);
  await page.mouse.move(x + 30, y + 25, { steps: 5 });
  await page.mouse.up({ button: 'middle' });
  await waitForRotation(afterKeyboard);
  assert.equal(await cursor(), 'default');

  await compass.click({ modifiers: ['Control'] });
  await page.waitForFunction((key) => {
    const camera = JSON.parse(localStorage.getItem(key) ?? '{}');
    return camera.orbit && camera.yaw === 0 && camera.pitch === 0 && !camera.roll;
  }, VIEW_KEY);
  assert.equal(await compass.getAttribute('aria-pressed'), 'true');
  await view.selectOption('orbit-left');
  await waitForRotation(0);
  await view.selectOption('reset-orientation');
  await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key) ?? '{}').yaw === 0, VIEW_KEY);

  await view.selectOption('orbit');
  await view.selectOption('reset-view');
}
