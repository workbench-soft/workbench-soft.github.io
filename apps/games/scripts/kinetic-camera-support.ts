import { closePanels, selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { CDPSession, Page } from 'playwright';

export type Contact = { id: number; x: number; y: number };
export type TouchType = 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel';
const activeTouches = new WeakMap<CDPSession, boolean>();
export async function dispatchTouch(session: CDPSession, type: TouchType, points: Contact[] = []) {
  await session.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  activeTouches.set(session, type === 'touchStart' || type === 'touchMove');
}

export async function withCameraTouch(page: Page, run: (session: CDPSession) => Promise<void>) {
  const session = await page.context().newCDPSession(page);
  let failed = false;
  let failure: unknown;
  try {
    await run(session);
  } catch (error) {
    failed = true;
    failure = error;
  }
  for (const cleanup of [
    async () => {
      if (activeTouches.get(session)) await dispatchTouch(session, 'touchCancel');
    },
    () => session.detach(),
  ]) {
    try {
      await cleanup();
    } catch (error) {
      if (!failed) {
        failed = true;
        failure = error;
      } else console.error('Touch cleanup after original test failure:', error);
    }
  }
  if (failed) throw failure;
}

export async function boardCentre(page: Page) {
  await closePanels(page);
  const board = page.locator('#board');
  await board.scrollIntoViewIfNeeded();
  const rect = await board.boundingBox();
  assert.ok(rect);
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

export async function partCount(page: Page, count: number) {
  await page.waitForFunction(
    (expected) =>
      Array.from(document.querySelectorAll<HTMLOptionElement>('#part-picker option')).filter((o) => o.value).length ===
      expected,
    count,
  );
}

export async function expectPose(page: Page, id: string, x: number, y: number) {
  await selectPart(page, id);
  await page.waitForFunction(
    (expected) =>
      Math.abs(Number(document.getElementById('pos-x')?.textContent) - expected.x) < 0.01 &&
      Math.abs(Number(document.getElementById('pos-y')?.textContent) - expected.y) < 0.01,
    { x, y },
  );
}

export async function renderedBoard(page: Page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  return page.locator('#board').evaluate((node) => (node as HTMLCanvasElement).toDataURL());
}

export function watchCameraEdits(page: Page) {
  const edits: string[] = [];
  const actions = new Set(['put', 'edit', 'delete', 'disconnect', 'unlink', 'link', 'translate-parts']);
  page.on('websocket', (socket) => {
    socket.on('framesent', ({ payload }) => {
      const value = JSON.parse(String(payload)) as { t: string; edit?: { t: string } };
      const action = value.edit?.t ?? value.t;
      if (actions.has(action)) edits.push(action);
    });
  });
  return edits;
}

export async function fitPart(page: Page, id: string) {
  await selectPart(page, id);
  await page.locator('#select').click();
  await page.locator('#view-options').selectOption('fit-selection');
  return boardCentre(page);
}
