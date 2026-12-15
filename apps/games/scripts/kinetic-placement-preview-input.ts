import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { closePanels, openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { visiblePlacementPoint } from './kinetic-placement-preview-centre.ts';
import { placedAction, previewKind, placementShot, removePlacementProbe } from './kinetic-placement-preview-support.ts';

async function mousePlacement(a: Page, watches: HistoryWatch[]) {
  await previewKind(a, 'ramp', '30');
  const point = await visiblePlacementPoint(a);
  const before = watches[0].commands.length;
  await a.mouse.move(point.x, point.y);
  await a.mouse.down();
  await paint(a);
  assert.equal(watches[0].commands.length, before, 'Mouse placement waits for release');
  await a.keyboard.press('Escape');
  await a.mouse.up();
  await paint(a);
  assert.equal(watches[0].commands.length, before, 'Escape cancels a held mouse placement');
  await previewKind(a, 'ramp', '30');
  const next = await visiblePlacementPoint(a);
  const placed = await placedAction(a, watches, () => a.mouse.click(next.x, next.y), 'ramp', 30);
  await removePlacementProbe(a, watches, placed.id);
}

export async function placementInputSmoke(a: Page, b: Page, watches: HistoryWatch[]) {
  await previewKind(a, 'ramp', '-30');
  await openPanel(a, 'library');
  const board = a.locator('#board');
  const point = await visiblePlacementPoint(a);
  const bounds = await board.boundingBox();
  assert.ok(bounds);
  const dragged = await placedAction(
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
  await removePlacementProbe(a, watches, dragged.id);
  await mousePlacement(a, watches);
  await previewKind(b, 'ramp', '45');
  await closePanels(b);
  const touchPoint = await visiblePlacementPoint(b);
  const peers = [watches[1], watches[0]];
  const touched = await placedAction(b, peers, () => b.touchscreen.tap(touchPoint.x, touchPoint.y), 'ramp', 45);
  await removePlacementProbe(b, peers, touched.id);
  await previewKind(b, 'ramp', '45');
  await closePanels(b);
  const heldPoint = await visiblePlacementPoint(b);
  const before = watches[1].commands.length;
  await withCameraTouch(b, async (session) => {
    await dispatchTouch(session, 'touchStart', [{ id: 7, x: heldPoint.x, y: heldPoint.y }]);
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
