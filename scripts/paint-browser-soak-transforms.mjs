import assert from 'node:assert/strict';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';
import {
  checkTransformPixels,
  measureTransformDraws,
  openTransformProject,
  selectTransform,
} from './paint-browser-soak-transform-fixture.mjs';
import { waitTransformCheckpoint } from './paint-browser-soak-transform-checkpoint.mjs';

async function verifyRestoredHistory(page, count) {
  await page.reload();
  await page.waitForFunction(
    () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
  );
  await checkTransformPixels(page, count);
  for (let i = 1; i <= 3; i++) {
    await page.locator('#undo').click();
    await checkTransformPixels(page, count - i);
  }
  assert.equal(await page.locator('#undo').isDisabled(), true);
  for (let i = 2; i >= 0; i--) {
    await page.locator('#redo').click();
    await checkTransformPixels(page, count - i);
  }
  assert.equal(await page.locator('#redo').isDisabled(), true);
  await selectTransform(page);
  await page.keyboard.press('Shift+ArrowRight');
  await checkTransformPixels(page, count + 1);
}

export async function verifyLayeredTransforms(browser, url, report, persist) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  const session = await context.newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  const sampleMemory = () => sampleSoakMemory(session, browserSession);
  try {
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    await page.waitForFunction(
      () => !document.querySelector('#recoveryStatus').textContent.includes('Checking browser storage'),
    );
    await openTransformProject(page);
    await checkTransformPixels(page, 0);
    await measureTransformDraws(page);
    report.transforms = { baseline: await sampleMemory(), batches: [] };
    let previous = 0;
    for (let batch = 1; batch <= 3; batch++) {
      const timings = [];
      for (let i = 1; i <= 8; i++) {
        const start = performance.now();
        await page.keyboard.press('Shift+ArrowRight');
        timings.push(performance.now() - start);
        await checkTransformPixels(page, (batch - 1) * 8 + i);
      }
      const checkpoint = await waitTransformCheckpoint(page, previous, batch * 8);
      previous = checkpoint.updated;
      const draws = await page.evaluate(() => window.transformDrawCounts);
      const memory = await sampleMemory();
      report.transforms.batches.push({ moves: batch * 8, timings, checkpoint, draws, memory });
      console.log(JSON.stringify({ transformBatch: report.transforms.batches.at(-1) }));
      await persist();
      assert.ok(draws.source >= batch * 8 && draws.sourceMax <= 28 * 28, 'bounded source draws');
      assert.ok(draws.display >= batch * 16 && draws.displayMax <= 38 * 28, 'bounded compositor draws');
      assert.equal(draws.fullCopies, 0, 'trusted transform rebuild avoids old-layer pixel copies');
      assert.equal(draws.fullDisplay, 0, 'translation never repaints the full composite');
    }
    const start = performance.now();
    await verifyRestoredHistory(page, 24);
    const checkpoint = await waitTransformCheckpoint(page, previous, 25);
    report.transforms.recovered = { durationMs: performance.now() - start, checkpoint, memory: await sampleMemory() };
    console.log(JSON.stringify({ transformRecovered: report.transforms.recovered }));
    await persist();
  } finally {
    await session.detach();
    await browserSession.detach();
    await context.close();
  }
}
