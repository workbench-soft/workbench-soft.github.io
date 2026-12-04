import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { dispatchTouch, renderedBoard, withCameraTouch } from './kinetic-camera-support.ts';
import { latest, type GroupWatch } from './kinetic-group-observer.ts';
import { expectGroup, groupPoint, resetGroupView, selectGroup } from './kinetic-group-support.ts';

export async function groupCancelSmoke(page: Page, watches: GroupWatch[], ids: string[]) {
  const pair = ids.slice(0, 2);
  await selectGroup(page, pair);
  await resetGroupView(page);
  console.log('Group cancellation: native Escape restores every previewed member');
  const original = latest(watches[0]).design;
  const baseline = watches.map((watch) => watch.edits.length);
  const driver = original.parts.find((part) => part.id === pair[0])!;
  const point = await groupPoint(page, driver);
  const before = await renderedBoard(page);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.move(point.x + 42, point.y + 15, { steps: 4 });
  assert.notEqual(await renderedBoard(page), before, 'A real group preview appeared before cancellation');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.equal(await renderedBoard(page), before, 'Escape restores both group outlines and their original poses');

  await withCameraTouch(page, async (session) => {
    for (const cancel of ['pointercancel', 'second-finger', 'view-change'] as const) {
      console.log('Group cancellation: ' + cancel);
      const first = { id: 21, ...point };
      await dispatchTouch(session, 'touchStart', [first]);
      await dispatchTouch(session, 'touchMove', [{ ...first, x: first.x + 42, y: first.y + 15 }]);
      assert.notEqual(await renderedBoard(page), before, 'Touch previews the group before ' + cancel);
      if (cancel === 'pointercancel') await dispatchTouch(session, 'touchCancel');
      else {
        if (cancel === 'second-finger')
          await dispatchTouch(session, 'touchStart', [
            { ...first, x: first.x + 42, y: first.y + 15 },
            { id: 22, x: first.x - 45, y: first.y + 55 },
          ]);
        else await page.locator('#view-options').selectOption('reset-view');
        await dispatchTouch(session, 'touchEnd');
      }
      assert.equal(await renderedBoard(page), before, cancel + ' restores the complete preview');
      await expectGroup(page, pair);
      assert.deepEqual(
        watches.map((watch) => watch.edits.length),
        baseline,
        'Cancellation sends no edit from either peer',
      );
      for (const watch of watches) assert.deepEqual(latest(watch).design, original);
    }
  });
}
