import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { TUTORIAL_STORAGE_KEY } from '../src/kinetic/tutorial-storage.ts';
import { latest, type GroupWatch } from './kinetic-group-observer.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { openTutorialHelp } from './kinetic-tutorial-support.ts';

export async function tutorialStartupCancellation(page: Page, watch: GroupWatch) {
  const original = page.url();
  const before = structuredClone(latest(watch).design);
  const progress = () =>
    page.evaluate(
      (key) => ({ local: localStorage.getItem(key), tab: sessionStorage.getItem(key) }),
      TUTORIAL_STORAGE_KEY,
    );
  const saved = await progress();
  const release = Promise.withResolvers<void>();
  const received = Promise.withResolvers<void>();
  const delivered = Promise.withResolvers<void>();
  const endpoint = '**/games/ws/machine-private/fork';
  await page.route(endpoint, async (route) => {
    const response = await route.fetch();
    assert.equal(response.status(), 201, 'The delayed request really created a private tutorial room');
    received.resolve();
    await release.promise;
    await route.fulfill({ response });
    delivered.resolve();
  });
  try {
    await openTutorialHelp(page);
    await page.locator('#tutorial-start').click();
    await received.promise;
    await page.keyboard.press('Escape');
    await page.locator('#tutorial-start').waitFor({ state: 'hidden' });
    const response = page.waitForResponse((item) => item.url().endsWith('/machine-private/fork'));
    release.resolve();
    await delivered.promise;
    await (await response).finished();
    await paint(page);
    assert.equal(page.url(), original, 'A cancelled launch cannot navigate on late success');
    assert.deepEqual(await progress(), saved, 'Late success cannot replace saved tutorial progress');
    assert.deepEqual(latest(watch).design, before, 'Cancel preserves the original workshop');
    assert.equal(await page.locator('#tutorial-help').evaluate((node) => node === document.activeElement), true);
  } finally {
    release.resolve();
    await page.unroute(endpoint);
  }
}
