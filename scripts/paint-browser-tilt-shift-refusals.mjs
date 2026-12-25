import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { readRaster } from './paint-browser-retouch-raster.mjs';

async function verifyRefusal(page, reason) {
  const before = await readRaster(page);
  await page.locator('#tiltShift').click();
  await page.getByRole('status').filter({ hasText: reason }).waitFor();
  assert.equal(await page.getByRole('dialog', { name: 'Tilt Shift' }).count(), 0, reason);
  assert.ok((await readRaster(page)).data.equals(before.data), 'A refusal keeps every byte');
}

/** Tilt Shift says why it does not open: a selection and a shared room. */
export async function verifyTiltShiftRefusals(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    await page.locator('.tools[data-paint-react] [data-tool="rectSelect"]').click();
    await drag(page, { x: 100, y: 100 }, { x: 300, y: 260 });
    await verifyRefusal(page, 'Clear the selection to use Tilt Shift.');

    const { outputFiles } = await build({
      entryPoints: ['scripts/paint-browser-v3-harness.ts'],
      bundle: true,
      write: false,
      logLevel: 'error',
      format: 'iife',
      globalName: 'PaintV3Harness',
      platform: 'browser',
      target: 'es2022',
    });
    await page.addScriptTag({ content: outputFiles[0].text });
    await page.evaluate(async () => {
      window.paintV3Fixture = await window.PaintV3Harness.attach({ patterned: true });
    });
    const ready = () => window.paintV3Fixture.snapshot().status.phase === 'ready';
    await page.waitForFunction(ready);
    await verifyRefusal(page, 'Open a local project to use Tilt Shift.');
    assert.equal(await page.evaluate(() => window.paintV3Fixture.snapshot().commits), 0, 'The room gets no write');
    await page.evaluate(() => window.paintV3Fixture.leave());
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
