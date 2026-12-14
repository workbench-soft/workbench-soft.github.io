import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { boardTarget, firstCampaignFixture, launchFirstCampaign, touchDrag } from './kinetic-first-campaign-gesture.ts';
import { groupPoint } from './kinetic-group-support.ts';
import { localReady, localSaved } from './kinetic-local-project-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { localRunDraft } from './kinetic-run-storage-support.ts';
import { verifyLocalCampaignRun } from './kinetic-first-campaign-local-run.ts';
import { installCampaignProfile } from './kinetic-first-campaign-profile.ts';

export async function firstCampaignLocalTouch(browser: Browser, origin: string) {
  const { first, level, kind } = firstCampaignFixture();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
    await installCampaignProfile(context);
    const page = await context.newPage(),
      errors: string[] = [];
    let sockets = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('websocket', () => sockets++);
    const launchStarted = await launchFirstCampaign(page, origin);
    await page.waitForURL((url) => url.searchParams.has('draft'));
    await localReady(page);
    await localSaved(page);
    await paint(page);
    const launchToReadyObservedMs = performance.now() - launchStarted;
    const initial = await localRunDraft(page);
    assert.equal(initial.backup.level, first.id);
    await openPanel(page, 'library');
    const choice = page.locator('.mission-part-choice[data-kind="' + kind + '"]');
    assert.ok(Number(await choice.locator('[data-stock]').textContent()) > 0);
    await choice.tap();
    await page.locator('#view-options').selectOption('reset-view');
    await paint(page);
    const ball = level.parts[0],
      goal = level.goals[0];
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
    await page
      .getByText('Move the preview inside the workshop bounds before placing.', { exact: true })
      .first()
      .waitFor();
    await touchDrag(page, from, to, false, async () => {
      assert.deepEqual(await localRunDraft(page), initial, 'Preview movement does not save');
    });
    await localSaved(page);
    const placed = await localRunDraft(page);
    assert.equal(placed.revision, initial.revision + 1);
    assert.equal(placed.backup.design.parts.length, initial.backup.design.parts.length + 1);
    const part = placed.backup.design.parts.find(
      (item) => !initial.backup.design.parts.some((old) => old.id === item.id),
    );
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
    const moveStarted = performance.now();
    await touchDrag(page, at, target, false, async () => {
      assert.deepEqual(await localRunDraft(page), placed, 'Movement is only a preview until release');
    });
    await localSaved(page);
    const moved = await localRunDraft(page);
    assert.equal(moved.revision, placed.revision + 1);
    const saved = moved.backup.design.parts.find((item) => item.id === part.id);
    assert.ok(saved && Math.hypot(saved.x - part.x, saved.y - part.y) > 10);
    assert.equal(moved.backup.design.parts.length, placed.backup.design.parts.length);
    const moveToSavedObservedMs = performance.now() - moveStarted;
    const reopen = await verifyLocalCampaignRun(page, moved);
    assert.equal(sockets, 0);
    assert.deepEqual(errors, []);
    return {
      missionId: first.id,
      initialParts: initial.backup.design.parts.length,
      finalParts: moved.backup.design.parts.length,
      launchToReadyObservedMs,
      moveToSavedObservedMs,
      ...reopen,
    };
  } finally {
    await context.close();
  }
}
