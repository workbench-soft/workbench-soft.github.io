import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { observeAxisPaint, spatialAxisSmoke } from './kinetic-axis-move-smoke.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { localReady, localSaved } from './kinetic-local-project-support.ts';
import { localRunDraft } from './kinetic-run-storage-support.ts';

async function assertSpace(page: Page, dimension: '2D' | '3D', offline: boolean) {
  if (offline) {
    await localReady(page);
    await localSaved(page);
    const { backup } = await localRunDraft(page);
    assert.equal(backup.level, -1);
    assert.equal(backup.design.space ?? 'planar', dimension === '3D' ? 'spatial' : 'planar');
    assert.deepEqual(backup.design.parts, []);
    assert.deepEqual(backup.design.links, []);
  } else await connected(page);
  const badge = page.locator('#mission-selector [data-space-dimension="' + dimension + '"]');
  await badge.waitFor({ state: 'visible' });
  await page.locator('#current-mission').waitFor();
  await page.locator('#spatial-view').waitFor({ state: dimension === '3D' ? 'visible' : 'hidden' });
}

export async function sandboxSpaceSmoke(browser: Browser, origin: string) {
  for (const offline of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    try {
      if (offline) {
        await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
        await observeAxisPaint(context);
      }
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const key = offline ? 'draft' : 'room';
      const ids: string[] = [];
      for (const dimension of ['2D', '3D'] as const) {
        await page.goto(origin + '/games/kinetic/?lang=en');
        const mode = dimension === '2D' ? 'workshop' : 'workshop3d';
        await page.locator('[data-menu-mode="' + mode + '"]').click();
        await page.waitForURL((url) => url.searchParams.has(key));
        const id = new URL(page.url()).searchParams.get(key);
        assert.ok(id);
        ids.push(id);
        await assertSpace(page, dimension, offline);
        await page.reload();
        await assertSpace(page, dimension, offline);
        if (offline && dimension === '3D') await spatialAxisSmoke(page);
      }
      assert.notEqual(ids[0], ids[1], 'The sandboxes have independent persistent worlds');
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  console.log('KINETIC_SPACE_SANDBOX separate 2D and 3D online and offline worlds passed');
}
