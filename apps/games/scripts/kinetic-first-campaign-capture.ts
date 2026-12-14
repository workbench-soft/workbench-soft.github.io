import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { boardTarget } from './kinetic-first-campaign-gesture.ts';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { historyState, type HistorySnapshot, type HistoryWatch } from './kinetic-history-observer.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

type Point = { x: number; y: number };

export async function firstCampaignLostCapture(
  page: Page,
  watch: HistoryWatch,
  before: HistorySnapshot,
  from: Point,
  to: Point,
) {
  await boardTarget(page, from);
  await boardTarget(page, to);
  const count = watch.commands.length;
  const board = page.locator('#board');
  // Force the browser to relinquish actual capture, without dispatching a fake
  // cancellation or mutating editor state. The next native move delivers loss.
  await board.evaluate((node) => {
    const canvas = node as HTMLCanvasElement;
    canvas.addEventListener(
      'lostpointercapture',
      () => {
        if (canvas.dataset.kux08Capture === 'released') canvas.dataset.kux08Capture = 'lost';
      },
      { once: true },
    );
    canvas.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'touch' || !canvas.hasPointerCapture(event.pointerId)) return;
        canvas.dataset.kux08Capture = 'released';
        canvas.releasePointerCapture(event.pointerId);
      },
      { once: true },
    );
  });
  await withCameraTouch(page, async (session) => {
    await dispatchTouch(session, 'touchStart', [{ ...from, id: 1 }]);
    await dispatchTouch(session, 'touchMove', [{ ...to, id: 1 }]);
    assert.ok(['released', 'lost'].includes((await board.getAttribute('data-kux08-capture')) ?? ''));
    await dispatchTouch(session, 'touchMove', [{ x: to.x - 2, y: to.y, id: 1 }]);
    await page.locator('#board[data-kux08-capture="lost"]').waitFor({ state: 'attached' });
    await dispatchTouch(session, 'touchEnd');
  });
  await paint(page);
  await board.evaluate((node) => node.removeAttribute('data-kux08-capture'));
  assert.equal(watch.commands.length, count, 'Losing capture never submits a move');
  const actual = historyState(watch);
  assert.equal(actual.rev, before.rev);
  assert.deepEqual(actual.design, before.design);
  assert.deepEqual(actual.history, before.history, 'Lost capture creates no Undo entry');
  console.log('KUX08 first campaign native lost pointer capture');
}
