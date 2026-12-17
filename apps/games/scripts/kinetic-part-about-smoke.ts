import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { paint } from './kinetic-panel-smoke-support.ts';
import { libraryShot } from './kinetic-library-browser-support.ts';

export async function partAboutLayout(page: Page, width: number, height: number) {
  const about = page.getByLabel('About Brass ball', { exact: true });
  await about.scrollIntoViewIfNeeded();
  await page.locator('#library-panel').evaluate(async (node) => {
    await new Promise(requestAnimationFrame);
    await Promise.all(node.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
    await new Promise(requestAnimationFrame);
  });
  await about.evaluate((node) => (node as HTMLElement).focus({ preventScroll: true }));
  await paint(page);
  const viewportScroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
  const geometry = () =>
    about.evaluate((node) => {
      const { x, y, width: boxWidth, height: boxHeight } = node.getBoundingClientRect();
      return { box: { x, y, width: boxWidth, height: boxHeight }, scroll: node.closest('.panel-body')?.scrollTop };
    });
  const before = await geometry();
  await page.keyboard.press('Enter');
  const detail = page.locator('.part-about-panel');
  await detail.waitFor({ state: 'visible' });
  assert.equal(
    await detail.locator('.part-about-header button').evaluate((node) => node === document.activeElement),
    true,
    'Opening details moves focus into the overlay',
  );
  const [panel, card] = await Promise.all([page.locator('#library-panel').boundingBox(), detail.boundingBox()]);
  assert.ok(panel && card && Math.abs(panel.width - card.width) <= 2, 'Details fill the panel');
  assert.equal(
    await detail.locator('.part-about-scroll').evaluate((node) => node.scrollWidth <= node.clientWidth),
    true,
  );
  const preview = await detail.locator('.part-example > svg').boundingBox();
  assert.ok(preview && card && preview.x >= card.x && preview.x + preview.width <= card.x + card.width + 1);
  assert.equal(await page.locator('#part-purpose-ball').isVisible(), true);
  await libraryShot(page, `part-about-${width}x${height}`);
  await page.keyboard.press('Escape');
  await detail.waitFor({ state: 'detached' });
  assert.equal(await page.locator('#library-panel').isVisible(), true, 'Escape closes only the details');
  const after = await geometry();
  assert.deepEqual(after.box, before.box, 'Opening details does not move the tile');
  assert.equal(after.scroll, before.scroll, 'Closing details preserves scroll');
  assert.deepEqual(
    await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY })),
    viewportScroll,
    'Closing details preserves page scroll',
  );
  assert.equal(await about.evaluate((node) => node === document.activeElement), true);
}

export async function partAboutMotion(page: Page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByLabel('About Brass ball', { exact: true }).press('Enter');
  const scene = page.locator('.part-example > svg');
  const pose = () => scene.locator('g[transform]').first().getAttribute('transform');
  const replay = page.getByRole('button', { name: 'Play the example again', exact: true });
  await replay.click();
  const first = await pose();
  await page.waitForFunction(
    (start) => document.querySelector('.part-example > svg g[transform]')?.getAttribute('transform') !== start,
    first,
  );
  const pause = page.getByRole('button', { name: 'Pause example', exact: true });
  await pause.click();
  const resume = page.getByRole('button', { name: 'Resume example', exact: true });
  await resume.waitFor();
  await paint(page);
  const paused = await pose();
  await page.waitForTimeout(250);
  assert.equal(await pose(), paused);
  await resume.click();
  await page.waitForFunction(
    (start) => document.querySelector('.part-example > svg g[transform]')?.getAttribute('transform') !== start,
    paused,
  );
  // A restarted scene must still be moving after its original three-second cycle.
  await replay.click();
  await page.waitForTimeout(3300);
  const second = await pose();
  await page.waitForFunction(
    (start) => document.querySelector('.part-example > svg g[transform]')?.getAttribute('transform') !== start,
    second,
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pause.waitFor({ state: 'detached' });
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
}
