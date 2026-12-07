import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected, until, watchPositions } from './kinetic-smoke-helpers.ts';
import { historyCommit, historySaved } from './kinetic-history-support.ts';
import { watchHistory } from './kinetic-history-observer.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { libraryShot } from './kinetic-library-browser-support.ts';

export async function starterMobileBuild(browser: Browser, origin: string) {
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const watch = watchPositions(page);
  const history = watchHistory(page);
  try {
    await page.goto(origin + '/games/kinetic/?new=1');
    await connected(page);
    await page.locator('#tutorial-help').tap();
    const room = new URL(page.url()).searchParams.get('room');
    await page.locator('.starter-mode-grid [data-mode="blank"]').tap();
    await page.waitForURL((url) => url.searchParams.get('room') !== room);
    await connected(page);
    await page.locator('#starter-dismiss').tap();
    await historySaved(page);
    const start = performance.now();
    const shortcut = page.locator('#quick-starter-part');
    await shortcut.waitFor();
    assert.equal(await shortcut.getAttribute('data-starter-kind'), 'ball');
    await accessibleTarget(page, '#quick-starter-part', 44);
    await shortcut.tap();
    await accessibleTarget(page, '#quick-place', 44);
    const putBall = await historyCommit(page, [history], () => page.locator('#quick-place').tap(), undefined, 'put');
    const ball = putBall.after.design.parts[0];
    assert.equal(ball.kind, 'ball');
    await page.locator('#quick-starter-part[data-starter-kind="ramp"]').waitFor();
    await accessibleTarget(page, '#quick-starter-part', 44);
    await shortcut.tap();
    await page.locator('#quick-place[data-suggested="true"]').waitFor();
    await accessibleTarget(page, '#quick-place', 44);
    await libraryShot(page, 'starter-ramp-320');
    const putRamp = await historyCommit(page, [history], () => page.locator('#quick-place').tap(), undefined, 'put');
    const ramp = putRamp.after.design.parts.find((part) => part.kind === 'ramp');
    assert.ok(ramp && ramp.y > ball.y + 59 && ramp.x > ball.x);
    assert.equal(putRamp.after.design.parts.length, 2);
    await historySaved(page);
    await accessibleTarget(page, '#play', 44);
    await page.locator('#play').tap();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await until(() => Math.abs((watch.positions.get(ball.id) ?? ball.x) - ball.x) > 5, 'Mobile starter ball rolls');
    console.log('KINETIC_FIRST_BUILD_MOBILE ' + JSON.stringify({ elapsedMs: performance.now() - start, parts: 2 }));
    await accessibilitySmoke([page]);
  } finally {
    watch.stop();
    await context.close();
  }
}
