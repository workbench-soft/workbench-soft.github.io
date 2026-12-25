import assert from 'node:assert/strict';
import { chooseCuratedMission } from './kinetic-choose-curated-mission.ts';
import type { Browser } from 'playwright';
import { contextToolsSmoke } from './kinetic-context-tools-smoke.ts';
import { mobileResultCard } from './kinetic-mobile-result-card.ts';
import { mobileSafeArea } from './kinetic-mobile-safe-area.ts';
import { mobileSpatialTools } from './kinetic-mobile-spatial-tools.ts';
import { mobileTouchTargets } from './kinetic-mobile-touch-targets.ts';
import { mobileUxLayout } from './kinetic-mobile-ux-layout.ts';
import { mobileUxEditLoop } from './kinetic-mobile-ux-edit-loop.ts';
import { firstCampaignTouch } from './kinetic-first-campaign-touch.ts';
import { firstCampaignTaps } from './kinetic-first-campaign-taps.ts';
import { firstCampaignLocalTouch } from './kinetic-first-campaign-local.ts';
import { logCampaignProfiles } from './kinetic-first-campaign-profile.ts';
import { watchHistory } from './kinetic-history-observer.ts';
import { historyReady, historySaved } from './kinetic-history-support.ts';

export async function mobileUxSmoke(browser: Browser, origin: string) {
  if (browser.browserType().name() === 'chromium') {
    await mobileSafeArea(browser, origin);
    await mobileResultCard(browser, origin);
    await mobileSpatialTools(browser, origin);
    await firstCampaignTouch(browser, origin);
    await firstCampaignTaps(browser, origin);
    const samples = [];
    for (let repeat = 0; repeat < 3; repeat++) samples.push(await firstCampaignLocalTouch(browser, origin));
    logCampaignProfiles(browser, samples);
  }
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
      await chooseCuratedMission(page, -60);
      await page.getByText('Immediate relay', { exact: true }).and(page.locator('#objective-title')).waitFor({
        state: 'attached',
      });
      await page.locator('#goal-progress').waitFor();
      await historySaved(page);
      if (touch) await mobileTouchTargets(page);
      await mobileUxLayout(page, width, height);
      if (process.env.KINETIC_SCREENSHOT_DIR)
        await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + `/w07-kux-parts-${width}x${height}.png` });
      await mobileUxEditLoop(page, watch, touch);
      await contextToolsSmoke(page, watch, touch);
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
