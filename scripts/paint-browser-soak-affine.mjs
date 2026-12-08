import assert from 'node:assert/strict';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';
import {
  measureTransformDraws,
  openTransformProject,
  selectTransform,
} from './paint-browser-soak-transform-fixture.mjs';
import { commands, checkAffinePixels } from './paint-browser-soak-affine-oracle.mjs';
import { waitAffineCheckpoint } from './paint-browser-soak-affine-checkpoint.mjs';

async function verifyAffineRecovery(page, hashes) {
  await page.reload();
  await page.waitForFunction(
    () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
  );
  const verify = async (count) => {
    assert.equal((await checkAffinePixels(page, count)).digest, hashes[count], 'exact recovered pixels ' + count);
  };
  await verify(24);
  for (let count = 23; count >= 21; count--) {
    await page.locator('#undo').click();
    await verify(count);
  }
  assert.equal(await page.locator('#undo').isDisabled(), true);
  for (let count = 22; count <= 24; count++) {
    await page.locator('#redo').click();
    await verify(count);
  }
  assert.equal(await page.locator('#redo').isDisabled(), true);
  await selectTransform(page);
  await page.keyboard.press(commands[24]);
  return checkAffinePixels(page, 25);
}

export async function verifyAffineEndurance(browser, url, report, persist) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  const session = await context.newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  const memory = () => sampleSoakMemory(session, browserSession);
  try {
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    await page.waitForFunction(
      () => !document.querySelector('#recoveryStatus').textContent.includes('Checking browser storage'),
    );
    await openTransformProject(page);
    const hashes = [(await checkAffinePixels(page, 0)).digest];
    await measureTransformDraws(page);
    report.affine = { baseline: await memory(), batches: [], hashes };
    let previous = 0;
    for (let offset = 0; offset < 24; offset += 8) {
      const timings = [];
      const checked = [];
      for (let i = offset; i < offset + 8; i++) {
        const start = performance.now();
        await page.keyboard.press(commands[i]);
        timings.push(performance.now() - start);
        const result = await checkAffinePixels(page, i + 1);
        checked.push(result.checked);
        hashes.push(result.digest);
        assert.notEqual(hashes.at(-1), hashes.at(-2), 'each affine command changes pixels');
      }
      const checkpoint = await waitAffineCheckpoint(page, previous, offset + 8);
      previous = checkpoint.updated;
      const { fullCopies: fullNonDisplayDraws, ...draws } = await page.evaluate(() => window.transformDrawCounts);
      report.affine.batches.push({
        commands: offset + 8,
        timings,
        checked,
        checkpoint,
        draws,
        fullNonDisplayDraws,
        memory: await memory(),
      });
      console.log(JSON.stringify({ affineBatch: report.affine.batches.at(-1) }));
      await persist();
    }
    const start = performance.now();
    const recovered = await verifyAffineRecovery(page, hashes);
    const checkpoint = await waitAffineCheckpoint(page, previous, 25);
    report.affine.recovered = { durationMs: performance.now() - start, recovered, checkpoint, memory: await memory() };
    console.log(JSON.stringify({ affineRecovered: report.affine.recovered }));
    await persist();
  } finally {
    await session.detach();
    await browserSession.detach();
    await context.close();
  }
}
