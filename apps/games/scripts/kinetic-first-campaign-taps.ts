import { accessibleTarget } from './kinetic-a11y-focus.ts';
import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { sceneBounds } from '../src/kinetic/viewport-fit.ts';
import { firstCampaignFixture, launchFirstCampaign, savedCamera } from './kinetic-first-campaign-gesture.ts';
import { localCommit } from './kinetic-local-commit-support.ts';
import { localSaved } from './kinetic-local-project-support.ts';
import { panelExpanded, paint } from './kinetic-panel-smoke-support.ts';
import { localRunDraft } from './kinetic-run-storage-support.ts';

// Keep the default camera. The drag scenario resets the view to calculate world coordinates.
export async function firstCampaignTaps(browser: Browser, origin: string) {
  const { kind, level } = firstCampaignFixture();
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
    try {
      await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
      const page = await context.newPage();
      await launchFirstCampaign(page, origin);
      await localSaved(page);
      const before = await localRunDraft(page);
      const library = page.locator('#toggle-library');
      const choice = page.locator('.mission-part-choice[data-kind="' + kind + '"]');
      const stock = async () => Number(await choice.locator('[data-stock]').textContent());
      await library.tap();
      const available = await stock();
      assert.ok(available > 0);
      await choice.tap();
      await panelExpanded(page, 'library', false);
      await paint(page);
      const board = page.locator('#board');
      const camera = await savedCamera(page);
      const box = await board.boundingBox();
      assert.ok(box);
      const bounds = sceneBounds(level.parts, level.goals);
      const x = box.x + box.width / 2 - camera.x * camera.scale;
      const y = box.y + box.height / 2 - camera.y * camera.scale;
      const scene = {
        left: x + bounds.left * camera.scale,
        right: x + bounds.right * camera.scale,
        top: y + bounds.top * camera.scale,
        bottom: y + bounds.bottom * camera.scale,
      };
      for (const selector of ['.objective', '#notice', '#reset-mission', '#transport-panel']) {
        const r = await page.locator(selector).boundingBox();
        assert.ok(r);
        assert.ok(
          r.x + r.width <= scene.left || r.x >= scene.right || r.y + r.height <= scene.top || r.y >= scene.bottom,
          selector + ' clears the first mission before placing',
        );
      }
      await board.tap();
      const saved = await localCommit(page, before.revision + 1, 'three taps');
      const added = saved.backup.design.parts.filter((p) => !before.backup.design.parts.some((old) => old.id === p.id));
      assert.deepEqual(
        added.map((p) => p.kind),
        [kind],
      );
      const tools = page.locator('#context-part-tools');
      await tools.waitFor({ state: 'visible' });
      await paint(page);
      const toolbar = await tools.boundingBox();
      const current = await board.boundingBox();
      assert.ok(toolbar && current);
      const left = current.x + current.width / 2 - camera.x * camera.scale;
      const top = current.y + current.height / 2 - camera.y * camera.scale;
      for (const marker of [level.parts[0], ...level.goals]) {
        const goal = sceneBounds([], [marker]);
        assert.ok(
          toolbar.x + toolbar.width <= left + goal.left * camera.scale ||
            toolbar.x >= left + goal.right * camera.scale ||
            toolbar.y + toolbar.height <= top + goal.top * camera.scale ||
            toolbar.y >= top + goal.bottom * camera.scale,
          'The selected ramp toolbar clears the start and receiver',
        );
      }
      await library.tap();
      assert.equal(await stock(), available - 1);
      await choice.tap();
      await page.locator('#quick-cancel-place').tap();
      await library.tap();
      assert.equal(await stock(), available - 1);
      assert.deepEqual(await localRunDraft(page), saved, 'Cancel preserves the saved blueprint and revision');
      if (width === 320) {
        await library.tap();
        await page.setViewportSize({ width, height: 234 });
        await paint(page);
        for (const selector of ['#toggle-objective', '#reset-mission', '#play']) {
          await page.locator(selector).scrollIntoViewIfNeeded();
          await accessibleTarget(page, selector, 44);
        }
      }
      console.log('KUX08 three taps, inventory and cancellation', width, height);
    } finally {
      await context.close();
    }
  }
}
