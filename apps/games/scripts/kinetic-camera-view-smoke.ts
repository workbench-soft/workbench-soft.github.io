import { paint, selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { boardCentre, dispatchTouch, expectPose, partCount, renderedBoard } from './kinetic-camera-support.ts';
import { withCameraTouch } from './kinetic-camera-support.ts';
import { idleFrameSmoke } from './kinetic-idle-frame-smoke.ts';
import { groupPoint } from './kinetic-group-support.ts';
import type { Part } from '../src/shared/machine.ts';

async function placeAtClearPoint(a: Page, b: Page, x: number, y: number, fitted?: Part[]) {
  await a.locator('[data-kind="ball"]').click();
  const centre = await boardCentre(a);
  await a.mouse.click(centre.x, centre.y);
  await paint(a);
  await partCount(a, 2);
  await partCount(b, 2);
  const target = await groupPoint(a, { x, y }, false, fitted);
  await a.mouse.click(target.x, target.y);
  await partCount(a, 3);
  await partCount(b, 3);
  await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  const id = await a.locator('#part-picker').inputValue();
  assert.ok(id);
  await expectPose(a, id, x, y);
  await expectPose(b, id, x, y);
  await a.locator('#delete').click();
  await partCount(a, 2);
  await partCount(b, 2);
}

export async function cameraViewSmoke(a: Page, b: Page, driver: string) {
  console.log('Camera view: keyboard fit selection and reset');
  const more = a.locator('#view-options');
  await selectPart(a, driver);
  await more.focus();
  await a.keyboard.press('Space');
  await a.keyboard.press('f');
  await a.keyboard.press('Enter');
  assert.equal(await more.evaluate((node) => node === document.activeElement), true);
  await placeAtClearPoint(a, b, 300, 300, [{ id: driver, kind: 'gearDrive', x: 400, y: 300, a: 0 }]);
  await more.focus();
  await a.keyboard.press('Space');
  await a.keyboard.press('r');
  await a.keyboard.press('Enter');
  await placeAtClearPoint(a, b, 480, 410);

  await withCameraTouch(a, async (session) => {
    for (const reduced of [false, true]) {
      console.log('Camera view: pan inertia with reduced motion ' + reduced);
      await a.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await more.selectOption('reset-view');
      await a.locator('#pan').click();
      const center = await boardCentre(a);
      const contact = { id: 10, x: center.x - 60, y: center.y };
      await dispatchTouch(session, 'touchStart', [contact]);
      for (let i = 1; i <= 4; i++) {
        await a.waitForTimeout(18);
        await dispatchTouch(session, 'touchMove', [{ ...contact, x: contact.x + i * 25 }]);
      }
      await dispatchTouch(session, 'touchEnd');
      const released = await renderedBoard(a);
      await a.waitForTimeout(100);
      const later = await renderedBoard(a);
      if (reduced) assert.equal(later, released, 'Reduced motion disables pan inertia');
      else assert.notEqual(later, released, 'A released pan continues with bounded inertia');
      await a.waitForTimeout(reduced ? 150 : 2200);
      const stopped = await renderedBoard(a);
      await a.waitForTimeout(150);
      assert.equal(await renderedBoard(a), stopped, 'Camera coasting settles to a stationary image');
      await idleFrameSmoke(a);
    }
  });
  await a.emulateMedia({ reducedMotion: 'no-preference' });
}
