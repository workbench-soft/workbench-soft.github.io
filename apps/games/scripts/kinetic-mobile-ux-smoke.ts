import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { mobileUxLayout } from './kinetic-mobile-ux-layout.ts';
import { historyState, watchHistory, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReady, historySaved } from './kinetic-history-support.ts';
import { dragGroup, groupPoint } from './kinetic-group-support.ts';
import { closePanels, openPanel, panelExpanded } from './kinetic-panel-smoke-support.ts';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';

async function buildAndRun(page: Page, watch: HistoryWatch, touch: boolean) {
  const tap = async (x: number, y: number) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  await page.locator('button.part[data-kind="relay"]').click();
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

export async function mobileUxSmoke(browser: Browser, origin: string) {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1280, 800],
  ]) {
    const touch = width <= 850;
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const watch = watchHistory(page);
      await page.goto(origin + '/games/kinetic/?new=1');
      await historyReady(page, watch);
      page.once('dialog', (dialog) => void dialog.accept());
      await page.locator('#level').selectOption('-60');
      await page.getByText('Immediate relay', { exact: true }).and(page.locator('#objective-title')).waitFor();
      await historySaved(page);
      await mobileUxLayout(page, width, height);
      if (process.env.KINETIC_SCREENSHOT_DIR)
        await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + `/w07-kux-parts-${width}x${height}.png` });
      await buildAndRun(page, watch, touch);
      await page.reload();
      await page.waitForFunction(
        () => document.getElementById('toggle-objective')?.getAttribute('aria-expanded') === 'false',
      );
      assert.deepEqual(errors, []);
      console.log(`KUX01–KUX05 ${browser.browserType().name()} ${width}×${height}`);
    } finally {
      await context.close();
    }
  }
}
