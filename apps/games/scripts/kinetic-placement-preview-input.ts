import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { closePanels, openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { visiblePlacementPoint } from './kinetic-placement-preview-centre.ts';
import { placedAction, previewKind, placementShot } from './kinetic-placement-preview-support.ts';

export async function placementInputSmoke(a: Page, b: Page, watches: HistoryWatch[]) {
  await previewKind(a, 'ramp', '-30');
  await openPanel(a, 'library');
  const board = a.locator('#board');
  const point = await visiblePlacementPoint(a);
  const bounds = await board.boundingBox();
  assert.ok(bounds);
  await placedAction(
    a,
    watches,
    () =>
      a.locator('[data-kind="ramp"]').dragTo(board, {
        targetPosition: { x: point.x - bounds.x, y: point.y - bounds.y },
      }),
    'ramp',
    -30,
  );
  await placementShot(a, 'native-drag');
  await previewKind(b, 'ramp', '45');
  await closePanels(b);
  const touchPoint = await visiblePlacementPoint(b);
  await placedAction(b, [watches[1], watches[0]], () => b.touchscreen.tap(touchPoint.x, touchPoint.y), 'ramp', 45);
  const before = watches[1].commands.length;
  await withCameraTouch(b, async (session) => {
    await dispatchTouch(session, 'touchStart', [{ id: 7, x: touchPoint.x, y: touchPoint.y }]);
    await paint(b);
    assert.equal(watches[1].commands.length, before, 'Native touch waits until release before placement');
    await previewKind(a, 'ball', '0');
    await placedAction(a, watches, () => a.locator('#place-center').click(), 'ball', 0);
    await dispatchTouch(session, 'touchEnd');
    await paint(b);
    assert.equal(watches[1].commands.length, before, 'A peer revision cancels a held touch placement');
  });
  await openPanel(b, 'inspector');
  await b.locator('#placement-angle').scrollIntoViewIfNeeded();
  await placementShot(b, 'native-touch');
}
