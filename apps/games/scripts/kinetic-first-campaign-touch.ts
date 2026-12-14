import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { CAMPAIGN_SERIES } from '../src/shared/machine-campaign-series.ts';
import { getLevel } from '../src/shared/machine-levels.ts';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { groupPoint } from './kinetic-group-support.ts';
import { historyState, watchHistory } from './kinetic-history-observer.ts';
import { historyCommit, historyReady } from './kinetic-history-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';

type Point = { x: number; y: number };
export async function boardTarget(page: Page, point: Point) {
  assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, point), 'board');
}

export async function touchDrag(
  page: Page,
  from: Point,
  to: Point,
  cancel = false,
  beforeRelease?: () => Promise<void>,
) {
  await withCameraTouch(page, async (session) => {
    await dispatchTouch(session, 'touchStart', [{ ...from, id: 1 }]);
    await dispatchTouch(session, 'touchMove', [{ ...to, id: 1 }]);
    await beforeRelease?.();
    await dispatchTouch(session, cancel ? 'touchCancel' : 'touchEnd');
  });
}

export async function firstCampaignTouch(browser: Browser, origin: string) {
  const series = CAMPAIGN_SERIES[0], first = series?.missions[0];
  assert.ok(series && first);
  const level = getLevel(first.id);
  assert.ok(level && level.inventory && level.parts[0] && level.goals[0]);
  const kind = Object.entries(level.inventory).find(([, count]) => count > 0)?.[0];
  assert.ok(kind);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage(), watch = watchHistory(page);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin + '/games/kinetic/?lang=en');
    await page.locator('[data-menu-mode="campaigns"]').tap();
    await page.locator('[data-campaign-series="' + series.id + '"]').tap();
    await page.locator('[data-campaign-path-next="' + first.id + '"]').tap();
    await historyReady(page, watch);
    assert.equal(historyState(watch).level, first.id);
    assert.equal(await page.locator('#objective-title').textContent(), first.title);
    await openPanel(page, 'library');
    const choice = page.locator('.mission-part-choice[data-kind="' + kind + '"]');
    const stock = Number(await choice.locator('[data-stock]').textContent());
    assert.ok(stock > 0);
    const start = historyState(watch);
    await choice.locator('..').locator('.mission-part-about').tap();
    await page.locator('#mission-part-detail').waitFor();
    assert.deepEqual(historyState(watch).design, start.design);
    assert.equal(Number(await choice.locator('[data-stock]').textContent()), stock);
    await choice.tap();
    await page.locator('#view-options').selectOption('reset-view');
    await paint(page);
    const ball = level.parts[0], goal = level.goals[0];
    const to = await groupPoint(page, { x: (ball.x + goal.x) / 2, y: (ball.y + goal.y) / 2 });
    const from = { x: to.x + 24, y: to.y + 22 };
    await boardTarget(page, from);
    await boardTarget(page, to);
    const placed = await historyCommit(page, [watch], () => touchDrag(page, from, to), undefined, 'put');
    const part = placed.after.design.parts.find((item) => !start.design.parts.some((base) => base.id === item.id));
    assert.ok(part && part.kind === kind);
    await page.locator('#quick-cancel-place').waitFor({ state: 'detached' });
    await paint(page);
    const at = await groupPoint(page, part);
    const target = { x: at.x + 32, y: at.y + 28 };
    await boardTarget(page, at);
    await boardTarget(page, target);
    const commandCount = watch.commands.length;
    await touchDrag(page, at, target, true);
    await paint(page);
    assert.equal(watch.commands.length, commandCount);
    assert.deepEqual(historyState(watch).design, placed.after.design);
    const moved = await historyCommit(page, [watch], () => touchDrag(page, at, target), undefined, 'edit');
    const saved = moved.after.design.parts.find((item) => item.id === part.id);
    assert.ok(saved && Math.hypot(saved.x - part.x, saved.y - part.y) > 10);
    assert.equal(moved.after.design.parts.length, placed.after.design.parts.length);
    const reload = watchHistory(page);
    await page.reload();
    await historyReady(page, reload);
    assert.deepEqual(historyState(reload).design, moved.after.design, 'Reload keeps the actual moved part');
    await historyCommit(page, [reload], () => page.locator('#history-undo').tap(), placed.after.design, 'history-undo');
    await historyCommit(page, [reload], () => page.locator('#history-redo').tap(), moved.after.design, 'history-redo');
    assert.deepEqual(errors, []);
    console.log('KUX08 first campaign native touch placement, cancellation, movement, reload and history');
  } finally {
    await context.close();
  }
}
