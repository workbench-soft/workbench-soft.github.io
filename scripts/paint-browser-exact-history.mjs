import assert from 'node:assert/strict';
import { assertExactPixels, openExactProject, pixelDifference, readArtwork } from './paint-browser-exact-fixture.mjs';
import { exactSteps } from './paint-browser-exact-steps.mjs';

// Undo and Redo redraw the whole document, while a gesture redraws only its dirty region.
// Comparing them proves both paths and the restored layers agree on every channel.
export async function verifyExactHistory(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await openExactProject(page);
    const states = [await readArtwork(page)];
    for (const [name, run, prepare] of exactSteps) {
      await prepare?.(page);
      assertExactPixels(await readArtwork(page), states.at(-1), name + ': setup leaves the artwork alone');
      await run(page);
      states.push(await readArtwork(page));
      const { count } = pixelDifference(states.at(-1), states.at(-2));
      // Merging the two lowest Normal layers repeats the same blends, so the picture stays the same.
      if (name === 'merge down') assert.equal(count, 0, name + ' keeps the artwork');
      else assert.ok(count > 0, name + ' changes the artwork');
      await page.locator('#undo').click();
      assertExactPixels(await readArtwork(page), states.at(-2), name + ': Undo');
      await page.locator('#redo').click();
      assertExactPixels(await readArtwork(page), states.at(-1), name + ': Redo');
    }
    for (let i = states.length - 2; i >= 0; i--) {
      await page.locator('#undo').click();
      assertExactPixels(await readArtwork(page), states[i], 'Undo to step ' + i);
    }
    for (let i = 1; i < states.length; i++) {
      await page.locator('#redo').click();
      assertExactPixels(await readArtwork(page), states[i], 'Redo to step ' + i);
    }
    assert.deepEqual(errors, []);
    console.log('Exact pixels: ' + exactSteps.length + ' tool, selection and layer steps match on Undo and Redo');
  } finally {
    await page.close();
  }
}
