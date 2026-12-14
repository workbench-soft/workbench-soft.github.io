import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint, Part } from '../src/shared/machine.ts';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { dragGroup, groupPoint } from './kinetic-group-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

type Point = { x: number; y: number };

// Context tools and compact panels can change the board size in the next frame.
// Reset only after that layout settles, then measure the resulting board.
export async function resetMobileView(page: Page) {
  await paint(page);
  await page.locator('#view-options').selectOption('reset-view');
  await paint(page);
}

export async function mobileBoardTarget(page: Page, point: Point, label: string) {
  const hit = await page.evaluate(({ x, y }) => {
    const node = document.elementFromPoint(x, y);
    return {
      id: node?.id,
      bounds: node?.getBoundingClientRect().toJSON(),
      text: node?.textContent?.trim(),
    };
  }, point);
  assert.equal(hit.id, 'board', label + ': ' + JSON.stringify({ point, hit }));
}

async function movePoints(page: Page, part: Part) {
  const from = await groupPoint(page, part);
  const to = { x: from.x + 28, y: from.y + 16 };
  await mobileBoardTarget(page, from, 'The moved part remains reachable after returning to Edit');
  await mobileBoardTarget(page, to, 'The movement destination is reachable');
  return { from, to };
}

async function interruptWithPinch(page: Page, watch: HistoryWatch, baseline: Blueprint, from: Point, to: Point) {
  const count = watch.commands.length;
  const candidates = [
    { x: from.x + 54, y: from.y - 20 },
    { x: from.x + 54, y: from.y + 20 },
    { x: from.x - 54, y: from.y - 20 },
    { x: from.x - 54, y: from.y + 20 },
  ];
  const second = await page.evaluate((points) => {
    return points.find(({ x, y }) => document.elementFromPoint(x, y)?.id === 'board');
  }, candidates);
  assert.ok(second, 'A second finger can reach the board');
  await withCameraTouch(page, async (session) => {
    await dispatchTouch(session, 'touchStart', [{ ...from, id: 1 }]);
    await dispatchTouch(session, 'touchMove', [{ ...to, id: 1 }]);
    await dispatchTouch(session, 'touchStart', [{ ...to, id: 1 }, { ...second, id: 2 }]);
    await dispatchTouch(session, 'touchEnd');
  });
  await paint(page);
  assert.equal(watch.commands.length, count, 'Starting a pinch cancels the uncommitted movement');
  assert.deepEqual(historyState(watch).design, baseline);
}

export async function moveAfterRun(page: Page, watch: HistoryWatch, baseline: Blueprint, relay: Part, touch: boolean) {
  await resetMobileView(page);
  let { from, to } = await movePoints(page, relay);
  const nativeTouch = touch && page.context().browser()?.browserType().name() === 'chromium';
  if (nativeTouch) {
    await interruptWithPinch(page, watch, baseline, from, to);
    await resetMobileView(page);
    ({ from, to } = await movePoints(page, relay));
  }
  const move = () =>
    nativeTouch
      ? withCameraTouch(page, async (session) => {
          await dispatchTouch(session, 'touchStart', [{ ...from, id: 3 }]);
          await dispatchTouch(session, 'touchMove', [{ ...to, id: 3 }]);
          await dispatchTouch(session, 'touchEnd');
        })
      : dragGroup(page, from, to);
  await historyCommit(page, [watch], move, undefined, 'edit');
  await historyCommit(page, [watch], () => page.locator('#history-undo').click(), baseline, 'history-undo');
}
