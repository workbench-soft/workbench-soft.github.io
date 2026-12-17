import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { boardCentre, dispatchTouch, expectPose, fitPart, partCount, renderedBoard } from './kinetic-camera-support.ts';
import { withCameraTouch } from './kinetic-camera-support.ts';

export async function cameraTouchSmoke(a: Page, b: Page, driver: string, gear: string, edits: string[]) {
  await withCameraTouch(a, async (session) => {
    const send = (type: Parameters<typeof dispatchTouch>[1], points?: Parameters<typeof dispatchTouch>[2]) =>
      dispatchTouch(session, type, points);
    console.log('Camera touch: three-finger placement suppression and resumed pinch');
    await fitPart(a, driver);
    await a.locator('#zoom-out').click({ clickCount: 2 });
    await a.locator('[data-kind="ball"]').click();
    const center = await boardCentre(a);
    const first = { id: 1, x: center.x - 45, y: center.y + 60 };
    const second = { id: 2, x: center.x + 45, y: center.y + 60 };
    const third = { id: 3, x: center.x, y: center.y - 60 };
    const baseline = edits.length;
    await send('touchStart', [first]);
    await send('touchStart', [first, second]);
    await send('touchStart', [first, second, third]);
    await send('touchMove', [first, second]);
    const before = await renderedBoard(a);
    await send('touchMove', [
      { ...first, x: first.x - 35 },
      { ...second, x: second.x + 35 },
    ]);
    assert.notEqual(await renderedBoard(a), before, 'The remaining pair still zooms after a third finger lifts');
    await send('touchEnd');
    await a.waitForTimeout(150);
    assert.equal(edits.length, baseline, 'A placement-mode pinch sends no put or edit command');
    await partCount(a, 2);
    await partCount(b, 2);

    console.log('Camera touch: fresh single tap');
    const targetCentre = await boardCentre(a);
    // The fitted driver occupies the centre; choose clear space to its left without changing the view.
    const tap = { id: 4, x: targetCentre.x - 240, y: targetCentre.y };
    await send('touchStart', [tap]);
    await send('touchEnd');
    await partCount(a, 3);
    await partCount(b, 3);
    assert.deepEqual(edits.slice(baseline), ['put'], 'A fresh single tap places exactly once');
    await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
    const ball = await a.locator('#part-picker').inputValue();
    assert.ok(ball && ball !== driver && ball !== gear);
    await a.locator('#delete').click();
    await partCount(a, 2);
    await partCount(b, 2);

    for (const cancel of ['second-finger', 'pointercancel', 'view-change'] as const) {
      console.log('Camera touch: drag cancellation by ' + cancel);
      const point = { id: 5, ...(await fitPart(a, driver)) };
      const saved = edits.length;
      const restored = await renderedBoard(a);
      await send('touchStart', [point]);
      await send('touchMove', [{ ...point, x: point.x - 42 }]);
      if (cancel === 'second-finger') {
        await send('touchStart', [
          { ...point, x: point.x - 42 },
          { id: 6, x: point.x - 50, y: point.y + 50 },
        ]);
        await send('touchEnd');
      } else if (cancel === 'view-change') {
        await a.locator('#zoom-in').click();
        await send('touchEnd');
      } else await send('touchCancel');
      await a.waitForTimeout(150);
      assert.equal(edits.length, saved, cancel + ' restores the preview without sending an edit');
      if (cancel !== 'view-change') assert.equal(await renderedBoard(a), restored, 'Cancelled preview restores pixels');
      await expectPose(a, driver, 400, 300);
      await expectPose(b, driver, 400, 300);
    }

    console.log('Camera touch: link-mode pinch suppression');
    const target = await fitPart(a, gear);
    await a.locator('#link').click();
    assert.equal(await a.locator('#link').getAttribute('aria-pressed'), 'true');
    await selectPart(a, driver);
    await a.locator('#connect-selected').click();
    const saved = edits.length;
    await boardCentre(a);
    const endpoint = { id: 7, ...target };
    await send('touchStart', [endpoint]);
    await send('touchStart', [endpoint, { id: 8, x: target.x - 50, y: target.y + 50 }]);
    await send('touchEnd');
    await a.waitForTimeout(150);
    assert.equal(edits.length, saved, 'Pinching over a compatible endpoint never creates a link');
    assert.match((await b.locator('#transmission-count').textContent()) ?? '', /^0 \//);
    await a.locator('#select').click();
  });
}
