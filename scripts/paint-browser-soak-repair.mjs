import assert from 'node:assert/strict';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';
import { installRepairProbe } from './paint-browser-soak-repair-probe.mjs';
import {
  checkAllRepairPixels,
  checkUnchangedRepair,
  openRepairDocument,
} from './paint-browser-soak-repair-fixture.mjs';
import { startRepair, readReleasedWorker } from './paint-browser-soak-repair-run.mjs';

export async function verifyRepairEndurance(browser, url, report, persist) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  await installRepairProbe(page);
  const session = await context.newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  const memory = () => sampleSoakMemory(session, browserSession);
  try {
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    await page.waitForFunction(
      () => !document.querySelector('#recoveryStatus').textContent.includes('Checking browser storage'),
    );
    await openRepairDocument(page);
    const layers = await page.locator('#layerList').textContent();
    await checkAllRepairPixels(page, false);
    report.repair = { baseline: await memory(), cancelled: [] };
    for (const mode of ['post', 'post', 'post', 'reply', 'reply', 'reply']) {
      const index = report.repair.cancelled.length;
      const { dialog, start } = await startRepair(page, mode);
      if (mode === 'reply') {
        await page.waitForFunction((index) => window.repairProbe.records[index]?.replies === 1, index);
        await dialog.locator('#aiCancel').click();
      }
      await dialog.waitFor({ state: 'hidden' });
      const worker = await readReleasedWorker(page, index, mode);
      assert.equal(await page.locator('#aiPreview').isVisible(), false);
      await checkUnchangedRepair(page, layers);
      report.repair.cancelled.push({ worker, durationMs: performance.now() - start, memory: await memory() });
      console.log(JSON.stringify({ repairCancelled: report.repair.cancelled.at(-1) }));
      await persist();
    }
    await checkAllRepairPixels(page, false);
    const invalidIndex = report.repair.cancelled.length;
    const { dialog } = await startRepair(page, 'invalid');
    await page.waitForFunction(
      () => document.querySelector('#aiStatus').textContent === 'Local repair worker returned invalid pixels.',
    );
    report.repair.invalid = await readReleasedWorker(page, invalidIndex, 'invalid');
    assert.equal(await dialog.locator('#aiPreview').isVisible(), false);
    await checkUnchangedRepair(page, layers);
    await page.evaluate(() => {
      window.repairProbe.mode = 'pass';
    });
    const start = performance.now();
    await dialog.locator('#aiGenerate').click();
    const preview = dialog.locator('#aiPreview');
    await preview.waitFor();
    const previewReadyMs = performance.now() - start;
    const worker = await readReleasedWorker(page, invalidIndex + 1, 'pass');
    await checkUnchangedRepair(page, layers);
    const previewSizes = await preview.locator('img').evaluateAll((images) =>
      Promise.all(
        images.map(async (image) => {
          await image.decode();
          return [image.naturalWidth, image.naturalHeight];
        }),
      ),
    );
    assert.equal(previewSizes.length, 2);
    for (const size of previewSizes) assert.equal(Math.max(...size), 384);
    report.repair.previewMemory = await memory();
    await checkAllRepairPixels(page, false);
    await page.waitForFunction(() => document.activeElement?.id === 'aiGenerate');
    const applyStart = performance.now();
    await page.keyboard.press('Enter');
    await dialog.waitFor({ state: 'hidden' });
    report.repair.applied = {
      worker,
      previewSizes,
      previewReadyMs,
      applyMs: performance.now() - applyStart,
      durationMs: performance.now() - start,
      memory: await memory(),
    };
    await checkAllRepairPixels(page, true);
    await page.locator('#undo').click();
    await checkAllRepairPixels(page, false);
    await page.locator('#redo').click();
    await checkAllRepairPixels(page, true);
    report.repair.verifiedPixels = 6 * 8000000;
    console.log(JSON.stringify({ repairApplied: report.repair.applied, verifiedPixels: report.repair.verifiedPixels }));
    await persist();
  } finally {
    await session.detach();
    await browserSession.detach();
    await context.close();
  }
}
