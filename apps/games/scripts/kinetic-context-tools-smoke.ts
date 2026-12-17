import assert from 'node:assert/strict';
import type { Part } from '../src/shared/machine.ts';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { closePanels, openPanel, paint, panelExpanded, visibleControl } from './kinetic-panel-smoke-support.ts';

export async function contextToolsSmoke(page: Page, watch: HistoryWatch, touch: boolean) {
  const baseline = historyState(watch).design;
  const relay = baseline.parts.find((p) => p.kind === 'relay');
  assert.ok(relay);
  await openPanel(page, 'inspector');
  await page.locator('#part-picker').selectOption(relay.id);
  await closePanels(page);
  const toolbar = page.locator('#context-part-tools');
  if (!touch) {
    assert.equal(await toolbar.count(), 0, 'Desktop retains its inspector');
    return;
  }
  await toolbar.waitFor({ state: 'visible' });
  const suggestions = page.locator('#part-suggestions > .part-suggestions');
  await suggestions.waitFor({ state: 'visible' });
  await paint(page);
  const tools = await toolbar.boundingBox();
  const rail = await suggestions.boundingBox();
  assert.ok(tools && rail && tools.y + tools.height <= rail.y - 7.99, 'All context actions clear the suggestion rail');
  await visibleControl(page, page.locator('#select'));
  await visibleControl(page, page.locator('#view-options'));
  const boxes: { x: number; y: number; width: number; height: number }[] = [];
  let minimumGap = Infinity;
  for (const id of ['rotate-left', 'rotate-right', 'delete', 'properties', 'close']) {
    const button = page.locator('#part-context-' + id);
    await visibleControl(page, button);
    const bounds = await button.boundingBox();
    assert.ok(bounds && bounds.width >= 48 && bounds.height >= 48, 'Context buttons retain Android touch targets');
    assert.ok(await button.getAttribute('aria-label'));
    for (const previous of boxes) {
      const gap = Math.max(
        bounds.x - previous.x - previous.width,
        previous.x - bounds.x - bounds.width,
        bounds.y - previous.y - previous.height,
        previous.y - bounds.y - bounds.height,
      );
      minimumGap = Math.min(minimumGap, gap);
      // Measure actual edges, including wrapped rows, allowing subpixel rounding.
      assert.ok(gap >= 7.99, `Context controls need an 8px gap; observed ${gap}px at ${id}`);
    }
    boxes.push(bounds);
  }
  const viewport = page.viewportSize();
  assert.ok(viewport);
  const rows = new Set(boxes.map(({ y }) => Math.round(y))).size;
  assert.ok(rows <= 2, `Context controls must fit in at most two rows; observed ${rows}`);
  const panelButtons = await page
    .locator('#panel-controls button:visible')
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().y));
  const panelRows = new Set(panelButtons.map(Math.round)).size;
  const docked = (await toolbar.getAttribute('data-docked')) === 'true';
  assert.ok(panelRows <= 2, `Common compact controls must fit in at most two rows; observed ${panelRows}`);
  console.log('KUX11 geometry', { viewport, panelRows, contextRows: rows, docked, minimumGap });
  if (process.env.KINETIC_SCREENSHOT_DIR)
    await page.screenshot({
      path: process.env.KINETIC_SCREENSHOT_DIR + `/w07-kux-context-${viewport.width}x${viewport.height}.png`,
    });
  for (const direction of ['right', 'left']) {
    const button = page.locator('#part-context-rotate-' + direction);
    const right = direction === 'right';
    const activate = () => (right ? button.tap() : button.press('Enter'));
    const turn = await historyCommit(page, [watch], activate, undefined, 'edit');
    const rotated: Part | undefined = turn.after.design.parts.find((part) => part.id === relay.id);
    assert.ok(rotated && Math.abs(rotated.a - relay.a - ((right ? 1 : -1) * Math.PI) / 12) < 0.00001);
    await historyCommit(page, [watch], () => page.locator('#history-undo').tap(), baseline, 'history-undo');
  }
  await page.locator('#part-context-properties').tap();
  await page.locator('#precise-panel > details > summary:focus').waitFor();
  await panelExpanded(page, 'inspector', true);
  assert.equal(await page.locator('#part-picker').inputValue(), relay.id);
  await page.keyboard.press('Escape');
  await page.locator('#toggle-inspector:focus').waitFor();
  await toolbar.waitFor({ state: 'visible' });
  page.once('dialog', (dialog) => void dialog.dismiss());
  await page.locator('#part-context-delete').tap();
  assert.deepEqual(historyState(watch).design, baseline);
  page.once('dialog', (dialog) => void dialog.accept());
  const deleted = await historyCommit(
    page,
    [watch],
    () => page.locator('#part-context-delete').tap(),
    undefined,
    'delete-parts',
  );
  assert.ok(!deleted.after.design.parts.some((part) => part.id === relay.id));
  await historyCommit(page, [watch], () => page.locator('#history-undo').tap(), baseline, 'history-undo');
  const redo = () => page.locator('#history-redo').tap();
  await historyCommit(page, [watch], redo, deleted.after.design, 'history-redo');
  await historyCommit(page, [watch], () => page.locator('#history-undo').tap(), baseline, 'history-undo');
}
