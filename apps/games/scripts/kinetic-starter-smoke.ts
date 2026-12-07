import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected, until, watchPositions } from './kinetic-smoke-helpers.ts';
import { basicCollectionSmoke } from './kinetic-library-basic-smoke.ts';
import { watchHistory } from './kinetic-history-observer.ts';
import { starterSinglePlacement, starterRepeatPlacement, starterDragPlaced } from './kinetic-starter-placement.ts';
import { inspectorDefaults, starterInspectorSmoke } from './kinetic-starter-inspector.ts';
import { starterMobileBuild } from './kinetic-starter-mobile-build.ts';

const canPause = () => document.getElementById('pause')?.getAttribute('aria-disabled') !== 'true';

export async function starterSmoke(browser: Browser, origin: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const page = await context.newPage();
  const watch = watchPositions(page);
  const history = watchHistory(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(origin + '/games/kinetic/?new=1');
    await connected(page);
    await inspectorDefaults(page, false);
    await page.locator('#tutorial-help').click();
    await page.locator('.starter-example-grid button').first().click();
    await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
    await connected(page);
    const hint = page.locator('.starter-hint');
    await hint.waitFor({ state: 'visible' });
    assert.match((await hint.textContent()) ?? '', /ball|ramp/i);
    await page.locator('#starter-action').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await hint.waitFor({ state: 'detached' });
    const ballMoved = () => Math.abs((watch.positions.get('demo-ball') ?? 240) - 240) > 5;
    await until(ballMoved, 'Ball rolls down the sample ramp');
    await page.waitForFunction(canPause);
    await page.locator('#reset').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    await page.locator('#tutorial-help').click();
    const sampleRoom = new URL(page.url()).searchParams.get('room');
    await page.locator('.starter-mode-grid [data-mode="blank"]').click();
    await page.waitForURL((url) => url.searchParams.get('room') !== sampleRoom);
    await connected(page);
    await page.locator('.starter-hint').waitFor({ state: 'visible' });
    assert.match((await page.locator('.starter-hint').textContent()) ?? '', /part|workshop/i);
    await page.locator('#starter-action').click();
    await page.locator('#starter-hint-title').waitFor({ state: 'detached' });
    await basicCollectionSmoke(page, true);
    const started = performance.now();
    const ball = await starterSinglePlacement(page, history);
    await page.locator('#play').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    const builtBallMoved = () => Math.abs((watch.positions.get(ball.id) ?? ball.x) - ball.x) > 5;
    await until(builtBallMoved, 'Built ball rolls down the ramp');
    console.log('KINETIC_FIRST_BUILD ' + JSON.stringify({ elapsedMs: performance.now() - started, parts: 2 }));
    await page.waitForFunction(canPause);
    await page.locator('#reset').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    await starterDragPlaced(page, history);
    await starterInspectorSmoke(page, history);
    await starterRepeatPlacement(page, history);
    assert.deepEqual(errors, []);
  } catch (error) {
    const state = await page.locator('#mode, #notice, #starter-hint-reason').allTextContents();
    console.error('Starter workshop state:', state);
    throw error;
  } finally {
    watch.stop();
    await context.close();
  }
  await starterMobileBuild(browser, origin);
}
