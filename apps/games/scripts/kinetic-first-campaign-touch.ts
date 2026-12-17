import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { boardTarget, firstCampaignFixture, launchFirstCampaign, touchDrag } from './kinetic-first-campaign-gesture.ts';
import { groupPoint } from './kinetic-group-support.ts';
import { historyState, watchHistory } from './kinetic-history-observer.ts';
import { historyCommit, historyReady } from './kinetic-history-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { firstCampaignResizedMove } from './kinetic-first-campaign-resize.ts';
import { firstCampaignLostCapture } from './kinetic-first-campaign-capture.ts';
import { firstCampaignSecondFinger } from './kinetic-first-campaign-pinch.ts';
import { firstCampaignNetwork, sharedCampaignCamera } from './kinetic-first-campaign-network.ts';

export async function firstCampaignTouch(browser: Browser, origin: string) {
  const { first, level, kind } = firstCampaignFixture();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage(),
      watch = watchHistory(page);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await launchFirstCampaign(page, origin);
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
    const ball = level.parts[0],
      goal = level.goals[0];
    const to = await groupPoint(page, { x: (ball.x + goal.x) / 2, y: (ball.y + goal.y) / 2 });
    const from = { x: to.x + 24, y: to.y + 22 };
    await boardTarget(page, from);
    await boardTarget(page, to);
    const placed = await historyCommit(page, [watch], () => touchDrag(page, from, to), undefined, 'put');
    const part = placed.after.design.parts.find((item) => !start.design.parts.some((base) => base.id === item.id));
    assert.ok(part && part.kind === kind);
    await page.locator('#quick-cancel-place').waitFor({ state: 'detached' });
    assert.equal(await page.locator('#quick-connect').count(), 0, 'Connector-free mission omits the rail action');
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
    await firstCampaignSecondFinger(page, watch, placed.after, at, target);
    const panel = page.locator('#toggle-library');
    const control = await panel.boundingBox();
    assert.ok(control && (await panel.getAttribute('aria-expanded')) === 'false');
    await boardTarget(page, at);
    await touchDrag(page, at, { x: control.x + control.width / 2, y: control.y + control.height / 2 });
    await paint(page);
    assert.equal(await panel.getAttribute('aria-expanded'), 'false', 'A captured drag does not activate the panel');
    assert.equal(watch.commands.length, commandCount, 'Dropping on a control sends no edit');
    assert.equal(historyState(watch).rev, placed.after.rev, 'An interrupted move creates no revision');
    assert.deepEqual(historyState(watch).design, placed.after.design);
    assert.deepEqual(historyState(watch).history, placed.after.history, 'No phantom Undo entry');
    await firstCampaignLostCapture(page, watch, placed.after, at, target);
    const moved = await firstCampaignResizedMove(page, watch, part, placed.after);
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
    await sharedCampaignCamera(page, reload);
    await firstCampaignNetwork(page, saved, historyState(reload));
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
