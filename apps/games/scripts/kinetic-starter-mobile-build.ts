import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { connected, until, watchPositions } from './kinetic-smoke-helpers.ts';
import { historyCommit, historySaved } from './kinetic-history-support.ts';
import { watchHistory } from './kinetic-history-observer.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { libraryShot } from './kinetic-library-browser-support.ts';
import deNotice from '../src/kinetic/i18n/text/workbench-notice/de.ts';

async function railTargets(page: Page) {
  const ids = await page
    .locator('#panel-controls button:visible')
    .evaluateAll((buttons) => buttons.map((node) => node.id));
  for (const id of ids) await accessibleTarget(page, '#' + id, 44);
}

export async function starterMobileBuild(browser: Browser, origin: string) {
  for (const locale of ['en-US', 'de-DE']) await mobileBuild(browser, origin, locale);
}

async function mobileBuild(browser: Browser, origin: string, locale: string) {
  const context = await browser.newContext({
    viewport: { width: 320, height: 640 },
    hasTouch: true,
    isMobile: true,
    locale,
  });
  const page = await context.newPage();
  const watch = watchPositions(page);
  const history = watchHistory(page);
  try {
    await page.goto(origin + '/games/kinetic/?new=1');
    await connected(page);
    await page.locator('#tutorial-help').tap();
    const room = new URL(page.url()).searchParams.get('room');
    await page.locator('[data-landing="sandbox"]').tap();
    await page.waitForURL((url) => url.searchParams.get('room') !== room);
    await connected(page);
    await page.locator('#starter-dismiss').tap();
    await historySaved(page);
    const parts = await page.locator('#toggle-library').boundingBox();
    const board = await page.locator('#board').boundingBox();
    assert.ok(parts && board && parts.x < board.x + 24 && parts.y + parts.height <= board.y);
    const start = performance.now();
    const shortcut = page.locator('#quick-starter-part');
    await shortcut.waitFor();
    assert.equal(await shortcut.getAttribute('data-starter-kind'), 'ball');
    await railTargets(page);
    await shortcut.tap();
    await railTargets(page);
    const putBall = await historyCommit(page, [history], () => page.locator('#quick-place').tap(), undefined, 'put');
    const ball = putBall.after.design.parts[0];
    assert.equal(ball.kind, 'ball');
    await page.locator('#quick-starter-part[data-starter-kind="ramp"]').waitFor();
    await railTargets(page);
    await shortcut.tap();
    await page.locator('#quick-place[data-suggested="true"]').waitFor();
    await railTargets(page);
    await libraryShot(page, 'starter-ramp-320-' + locale);
    const putRamp = await historyCommit(page, [history], () => page.locator('#quick-place').tap(), undefined, 'put');
    const ramp = putRamp.after.design.parts.find((part) => part.kind === 'ramp');
    assert.ok(ramp && ramp.y > ball.y + 59 && ramp.x > ball.x);
    assert.equal(putRamp.after.design.parts.length, 2);
    await historySaved(page);
    await railTargets(page);
    await accessibleTarget(page, '#play', 44);
    await page.locator('#play').tap();
    // The phase label follows the page locale.
    const running = locale.startsWith('de') ? deNotice.phases.running : 'RUNNING';
    await page.waitForFunction((text) => document.getElementById('mode')?.textContent === text, running);
    await until(() => Math.abs((watch.positions.get(ball.id) ?? ball.x) - ball.x) > 5, 'Mobile starter ball rolls');
    console.log(
      'KINETIC_FIRST_BUILD_MOBILE ' + JSON.stringify({ locale, elapsedMs: performance.now() - start, parts: 2 }),
    );
    await accessibilitySmoke([page]);
  } finally {
    watch.stop();
    await context.close();
  }
}
