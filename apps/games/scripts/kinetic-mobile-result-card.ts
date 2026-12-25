import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { firstCampaignFixture, launchFirstCampaign } from './kinetic-first-campaign-gesture.ts';
import { localReady } from './kinetic-local-project-support.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

const SCREENS = [
  [390, 844],
  [320, 568],
  [844, 390],
  // Mobile Safari on its side, between the camera cutout and the browser bar.
  [750, 330],
];

/** KUX10: after a failed run with a part selected, each button of the result card takes a touch. */
export async function mobileResultCard(browser: Browser, origin: string) {
  const { kind } = firstCampaignFixture();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
    const page = await context.newPage();
    await launchFirstCampaign(page, origin);
    await localReady(page);
    await page.locator('#toggle-library').tap();
    await page.locator(`.mission-part-choice[data-kind="${kind}"]`).tap();
    await page.locator('#board').tap();
    await page.locator('#context-part-tools').waitFor();
    await page.locator('#play').tap();
    await page.locator('.run-outcome').waitFor({ timeout: 30_000 });
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      await paint(page);
      await paint(page);
      const covered = await page.locator('.run-outcome-actions button').evaluateAll((buttons) =>
        buttons
          .filter((button) => {
            const box = button.getBoundingClientRect();
            const hit = (y: number) => button.contains(document.elementFromPoint(box.x + box.width / 2, y));
            return !hit(box.top + 4) || !hit(box.bottom - 4);
          })
          .map((button) => button.textContent),
      );
      assert.deepEqual(covered, [], `The result card keeps its buttons in reach at ${width}×${height}`);
    }
    await page.locator('#toggle-library').tap();
    await page.locator(`.mission-part-choice[data-kind="${kind}"]`).tap();
    await paint(page);
    assert.equal(await page.locator('.run-outcome').count(), 0, 'Picking a part clears the board for its placement');
    await page.locator('#board').tap({ position: { x: 450, y: 30 } });
    await page.locator('#context-part-tools').waitFor();
    await paint(page);
    const board = await page.locator('#board').evaluate((node) => node.getBoundingClientRect().height);
    assert.ok(board >= 180, `A placed part leaves room to drag it after a failed run: ${board}px`);
    console.log('KUX10 the result card keeps its buttons in reach on phones');
  } finally {
    await context.close();
  }
}
