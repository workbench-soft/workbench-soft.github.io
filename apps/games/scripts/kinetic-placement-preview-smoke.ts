import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { historyReady, historySaved } from './kinetic-history-support.ts';
import { historyPeers } from './kinetic-history-observer.ts';
import { emptyRunWatch, watchRun } from './kinetic-run-observer.ts';
import { placementHoldRoute } from './kinetic-placement-preview-route.ts';
import { placementAngleSmoke } from './kinetic-placement-preview-angle.ts';
import { placementCentreSmoke } from './kinetic-placement-preview-centre.ts';
import { placementInputSmoke } from './kinetic-placement-preview-input.ts';
import { placementLayoutSmoke } from './kinetic-placement-preview-layout.ts';
import { placementPendingSmoke, placementPhaseSmoke } from './kinetic-placement-preview-pending.ts';
import { placementShot } from './kinetic-placement-preview-support.ts';
import { placementRunPendingSmoke } from './kinetic-placement-preview-run-pending.ts';

export async function placementPreviewSmoke(source: Page) {
  const browser = source.context().browser();
  assert.ok(browser);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  const watches = [emptyRunWatch(), watchRun(b)];
  const hold = await placementHoldRoute(a, watches[0]);
  const errors: string[] = [];
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  try {
    assert.equal((await a.goto(new URL('/games/kinetic/?new=1', source.url()).href))?.status(), 200);
    await historyReady(a, watches[0]);
    await b.goto(a.url());
    await historyReady(b, watches[1]);
    a.once('dialog', (dialog) => void dialog.accept());
    await a.locator('#level').selectOption('-1');
    for (const page of [a, b]) {
      await connected(page);
      await page.locator('#objective').waitFor({ state: 'detached' });
      await historySaved(page);
    }
    await historyPeers(watches);
    await placementAngleSmoke(a, watches[0]);
    await placementCentreSmoke(a, watches);
    await placementInputSmoke(a, b, watches);
    await placementPendingSmoke(a, watches, hold);
    await placementRunPendingSmoke(a, watches, hold);
    await placementPhaseSmoke(a, watches[0]);
    await placementLayoutSmoke(b);
    assert.deepEqual(errors, []);
    console.log(
      'Placement preview passed: native angles, visible-centre 2D/3D, drag/touch, durable selection, stale intent and layouts.',
    );
  } catch (error) {
    await Promise.allSettled([placementShot(a, 'failure-desktop'), placementShot(b, 'failure-mobile')]);
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
