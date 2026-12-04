import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { dispatchTouch, renderedBoard, withCameraTouch } from './kinetic-camera-support.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse } from './kinetic-history-support.ts';
import { assertArrangement } from './kinetic-arrange-shape.ts';
import { rotationPoints } from './kinetic-arrange-pointer-support.ts';
import { arrangeShot } from './kinetic-arrange-support.ts';

export async function arrangeTouchSmoke(page: Page, watches: HistoryWatch[], ids: string[]) {
  await selectGroup(page, ids);
  const parts = historyState(watches[0]).design.parts.filter((part) => ids.includes(part.id));
  const points = await rotationPoints(page, parts),
    before = await renderedBoard(page);
  const counts = watches.map((watch) => watch.commands.length);
  await withCameraTouch(page, async (session) => {
    for (const cancel of ['pointercancel', 'second-finger'] as const) {
      await dispatchTouch(session, 'touchStart', [{ id: 81, ...points.start }]);
      await dispatchTouch(session, 'touchMove', [{ id: 81, ...points.middle }]);
      assert.notEqual(await renderedBoard(page), before, 'Native touch previews rotation before ' + cancel);
      if (cancel === 'pointercancel') await dispatchTouch(session, 'touchCancel');
      else {
        await dispatchTouch(session, 'touchStart', [
          { id: 81, ...points.middle },
          { id: 82, x: points.middle.x + 30, y: points.middle.y + 35 },
        ]);
        await dispatchTouch(session, 'touchEnd');
      }
      assert.equal(await renderedBoard(page), before, cancel + ' restores the complete group');
      assert.deepEqual(
        watches.map((watch) => watch.commands.length),
        counts,
      );
    }
    const result = await historyCommit(
      page,
      watches,
      async () => {
        await dispatchTouch(session, 'touchStart', [{ id: 83, ...points.start }]);
        await dispatchTouch(session, 'touchMove', [{ id: 83, ...points.end }]);
        await dispatchTouch(session, 'touchEnd');
      },
      undefined,
      'arrange-parts',
    );
    const operation = result.command.edit?.operation;
    assert.ok(operation?.t === 'rotate');
    const radius = Math.hypot(points.end.x - points.start.x, points.end.y - points.start.y) / Math.SQRT2;
    assert.ok(
      Math.abs(operation.angle - Math.PI / 2) * radius < 0.01,
      'Native touch reaches its endpoint within 0.01 CSS px',
    );
    assertArrangement(result.before.design, result.after.design, ids, operation);
    await arrangeShot(page, 'native-touch-rotation');
    await historyReverse(page, watches, 'undo', result.before.design);
  });
}
