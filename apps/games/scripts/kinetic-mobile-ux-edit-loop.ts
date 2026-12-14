import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historySaved } from './kinetic-history-support.ts';
import { dragGroup, groupPoint } from './kinetic-group-support.ts';
import { closePanels, openPanel, panelExpanded } from './kinetic-panel-smoke-support.ts';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';

export async function mobileUxEditLoop(page: Page, watch: HistoryWatch, touch: boolean) {
  const tap = async (x: number, y: number) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  await page.locator('button[data-kind="relay"]').click();
  if (touch) await panelExpanded(page, 'library', false);
  await page.locator('#view-options').selectOption('reset-view');
  const placement = await groupPoint(page, { x: 380, y: 175 });
  const placed = await historyCommit(page, [watch], () => tap(placement.x, placement.y), undefined, 'put');
  const relay = placed.after.design.parts.find((part) => part.kind === 'relay');
  const source = placed.after.design.parts.find((part) => part.kind === 'manualSwitch');
  assert.ok(relay && source);
  if ((await page.locator('#board').getAttribute('data-tool')) === 'place') {
    if (touch) await page.locator('#quick-cancel-place').tap();
    else await page.keyboard.press('Escape');
  }
  const selected = await groupPoint(page, relay);
  await tap(selected.x, selected.y);
  await openPanel(page, 'inspector');
  assert.equal(await page.locator('#part-picker').inputValue(), relay.id);
  await page.locator('.precise-panel > summary').click();
  await page.locator('#precise-angle').fill('15');
  await historyCommit(page, [watch], () => page.locator('#apply-pose').click(), undefined, 'edit');
  await closePanels(page);

  await page.locator('#quick-connect').click();
  assert.equal(await page.locator('#quick-connect').getAttribute('data-connecting'), 'true');
  await page.locator('#view-options').selectOption('reset-view');
  const start = await groupPoint(page, source);
  await tap(start.x, start.y);
  assert.ok((await page.locator('#connection-status').textContent())?.trim(), 'The touched source port is staged');
  const miss = await groupPoint(page, { x: 750, y: 210 });
  await tap(miss.x, miss.y);
  assert.equal(await page.locator('#quick-connect').getAttribute('data-connecting'), 'true');
  const end = await groupPoint(page, relay);
  await historyCommit(page, [watch], () => tap(end.x, end.y), undefined, 'link');
  const baseline = historyState(watch).design;
  assert.equal(baseline.links.length, 1);

  for (const [control, phase] of [
    ['play', 'RUNNING'],
    ['pause', 'PAUSED'],
    ['reset', 'EDIT'],
  ]) {
    await page.locator('#' + control).click();
    await page.waitForFunction((expected) => document.getElementById('mode')?.textContent === expected, phase);
    if (touch) {
      assert.equal(await page.locator('#play, #pause').count(), 1);
      const action = phase === 'RUNNING' ? '#pause' : '#play';
      assert.equal(await page.locator(action).isVisible(), true);
    }
    await historySaved(page);
  }
  assert.deepEqual(historyState(watch).design, baseline, 'Run, Pause and Edit retain the saved blueprint');

  await page.locator('#view-options').selectOption('reset-view');
  const from = await groupPoint(page, relay);
  const to = { x: from.x + 28, y: from.y + 16 };
  const nativeTouch = touch && page.context().browser()?.browserType().name() === 'chromium';
  if (nativeTouch) {
    const count = watch.commands.length;
    await withCameraTouch(page, async (session) => {
      const a = { ...from, id: 1 };
      const b = { x: from.x + 54, y: from.y - 20, id: 2 };
      await dispatchTouch(session, 'touchStart', [a]);
      await dispatchTouch(session, 'touchMove', [{ ...to, id: a.id }]);
      await dispatchTouch(session, 'touchStart', [{ ...to, id: a.id }, b]);
      await dispatchTouch(session, 'touchEnd');
    });
    assert.equal(watch.commands.length, count, 'Starting a pinch cancels the uncommitted movement');
    assert.deepEqual(historyState(watch).design, baseline);
    await page.locator('#view-options').selectOption('reset-view');
  }
  const startTarget = await page.evaluate(({ x, y }) => {
    const control = document.elementFromPoint(x, y);
    return { id: control?.id, bounds: control?.getBoundingClientRect().toJSON(), text: control?.textContent?.trim() };
  }, from);
  assert.equal(
    startTarget.id,
    'board',
    'The moved part remains reachable after returning to Edit: ' + JSON.stringify({ from, startTarget }),
  );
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
