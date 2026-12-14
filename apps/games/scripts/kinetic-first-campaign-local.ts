import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { CAMPAIGN_SERIES } from '../src/shared/machine-campaign-series.ts';
import { getLevel } from '../src/shared/machine-levels.ts';
import { boardTarget, touchDrag } from './kinetic-first-campaign-touch.ts';
import { groupPoint } from './kinetic-group-support.ts';
import { localReady, localSaved } from './kinetic-local-project-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { localRunDraft } from './kinetic-run-storage-support.ts';
import { runIdle, runShot } from './kinetic-run-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';

export async function firstCampaignLocalTouch(browser: Browser, origin: string) {
  const series = CAMPAIGN_SERIES[0], first = series?.missions[0];
  assert.ok(series && first);
  const level = getLevel(first.id);
  assert.ok(level && level.inventory && level.parts[0] && level.goals[0]);
  const kind = Object.entries(level.inventory).find(([, count]) => count > 0)?.[0];
  assert.ok(kind);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
    const page = await context.newPage(), errors: string[] = [];
    let sockets = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('websocket', () => sockets++);
    await page.goto(origin + '/games/kinetic/?lang=en');
    await page.locator('[data-menu-mode="campaigns"]').tap();
    await page.locator('[data-campaign-series="' + series.id + '"]').tap();
    await page.locator('[data-campaign-path-next="' + first.id + '"]').tap();
    await page.waitForURL((url) => url.searchParams.has('draft'));
    await localReady(page);
    await localSaved(page);
    const initial = await localRunDraft(page);
    assert.equal(initial.backup.level, first.id);
    await openPanel(page, 'library');
    const choice = page.locator('.mission-part-choice[data-kind="' + kind + '"]');
    assert.ok(Number(await choice.locator('[data-stock]').textContent()) > 0);
    await choice.tap();
    await page.locator('#view-options').selectOption('reset-view');
    await paint(page);
    const ball = level.parts[0], goal = level.goals[0];
    const to = await groupPoint(page, { x: (ball.x + goal.x) / 2, y: (ball.y + goal.y) / 2 });
    const from = { x: to.x + 24, y: to.y + 22 };
    await boardTarget(page, from);
    await boardTarget(page, to);
    const control = await page.locator('#toggle-library').boundingBox();
    assert.ok(control);
    await touchDrag(page, from, { x: control.x + control.width / 2, y: control.y + control.height / 2 });
    await paint(page);
    assert.deepEqual(await localRunDraft(page), initial, 'Invalid release spends no stock or revision');
    await page.locator('#quick-cancel-place').waitFor({ state: 'attached' });
    await page.getByText('Move the preview inside the workshop bounds before placing.', { exact: true }).first().waitFor();
    await touchDrag(page, from, to, false, async () => {
      assert.deepEqual(await localRunDraft(page), initial, 'Preview movement does not save');
    });
    await localSaved(page);
    const placed = await localRunDraft(page);
    assert.equal(placed.revision, initial.revision + 1);
    assert.equal(placed.backup.design.parts.length, initial.backup.design.parts.length + 1);
    const part = placed.backup.design.parts.find((item) => !initial.backup.design.parts.some((old) => old.id === item.id));
    assert.ok(part && part.kind === kind);
    await page.locator('#quick-cancel-place').waitFor({ state: 'detached' });
    await page.locator('#view-options').selectOption('reset-view');
    await paint(page);
    const at = await groupPoint(page, part);
    const target = { x: at.x + 32, y: at.y + 28 };
    await boardTarget(page, at);
    await boardTarget(page, target);
    await touchDrag(page, at, target, true);
    await paint(page);
    assert.deepEqual(await localRunDraft(page), placed, 'Cancelled movement does not save');
    await touchDrag(page, at, target, false, async () => {
      assert.deepEqual(await localRunDraft(page), placed, 'Movement is only a preview until release');
    });
    await localSaved(page);
    const moved = await localRunDraft(page);
    assert.equal(moved.revision, placed.revision + 1);
    const saved = moved.backup.design.parts.find((item) => item.id === part.id);
    assert.ok(saved && Math.hypot(saved.x - part.x, saved.y - part.y) > 10);
    assert.equal(moved.backup.design.parts.length, placed.backup.design.parts.length);
    for (const [id, phase] of [['play', 'RUNNING'], ['pause', 'PAUSED'], ['play', 'RUNNING'], ['reset', 'EDIT']] as const) {
      await runIdle(page);
      await page.locator('#' + id).tap();
      await waitForPhase(page, phase);
      await localSaved(page);
      assert.deepEqual(await localRunDraft(page), moved, 'Simulation control preserves the saved design');
    }
    await runIdle(page);
    await page.reload();
    await localReady(page);
    await localSaved(page);
    assert.deepEqual(await localRunDraft(page), moved, 'Reload preserves the moved local part');
    await runShot(page, 'kux08-first-campaign-local');
    assert.equal(sockets, 0);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
