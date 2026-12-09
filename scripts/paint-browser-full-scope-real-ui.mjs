import assert from 'node:assert/strict';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';

async function installStripedProject(page, target, size) {
  const project = await page.evaluate(({ width, height }) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    for (let x = 0; x < canvas.width; x++) {
      ctx.fillStyle = x % 2 ? 'rgb(220,220,220)' : 'rgb(40,40,40)';
      ctx.fillRect(x, 0, 1, canvas.height);
    }
    return {
      format: 'workbench-paint',
      version: 1,
      width: canvas.width,
      height: canvas.height,
      active: 0,
      layers: [
        {
          name: 'Full-resolution stripes',
          visible: true,
          locked: false,
          opacity: 1,
          blend: 'source-over',
          png: canvas.toDataURL(),
        },
      ],
    };
  }, size);
  await page.locator('#projectFile').setInputFiles({
    name: 'full-resolution.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await page.waitForFunction(({ width, height }) => {
    const canvas = document.querySelector('#image');
    return (
      canvas.width === width &&
      canvas.height === height &&
      document.querySelector('#status').textContent === 'Layered project opened.'
    );
  }, size);
  await page.locator('#colorCorrectionTarget').selectOption(target);
}

export async function verifyRealFullScopeUI(browser, url, axe, size = { width: 1024, height: 130 }) {
  const observations = [];
  for (const target of ['layer', 'composition']) {
    const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe, false, undefined, (page) =>
      installStripedProject(page, target, size),
    );
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await dialog
        .locator('summary')
        .filter({ hasText: /^Scopes$/ })
        .click();
      const red = dialog.getByRole('figure', { name: 'Red · Histogram', exact: true });
      const reference = 'P05 / P50 / P95: 40 / 40 / 220';
      await red.getByText(/^P05 \/ P50 \/ P95:/).waitFor();
      assert.notEqual(await red.getByText(reference, { exact: true }).count(), 1, 'Preview differs from full image');
      const measure = dialog.getByRole('button', { name: 'Measure full resolution', exact: true });
      const before = await resourceArtwork(page);
      await measure.focus();
      const started = performance.now();
      await page.keyboard.press('Enter');
      await red.getByText(reference, { exact: true }).waitFor();
      await dialog.getByText(/^Full-resolution sRGB measurements/).waitFor();
      const elapsedMs = performance.now() - started;
      if (axe) await audit('Real full-size ' + target + ' scope measurement');
      await dialog.getByRole('button', { name: 'Return to live preview', exact: true }).click();
      await dialog.getByText(/^Measurements of the sRGB preview/).waitFor();
      await red.getByText(/^P05 \/ P50 \/ P95:/).waitFor();
      assert.notEqual(await red.getByText(reference, { exact: true }).count(), 1);
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      const original = await page
        .locator('#image')
        .evaluate((canvas) => Array.from(canvas.getContext('2d').getImageData(0, 0, 2, 1).data));
      assert.deepEqual(original, [40, 40, 40, 255, 220, 220, 220, 255]);
      assert.deepEqual(await resourceArtwork(page), before, 'Measurement preserves artwork and history');
      assert.deepEqual(errors, []);
      observations.push({ target, ...size, elapsedMs });
    } finally {
      await page.close();
    }
  }
  console.log(JSON.stringify({ fullResolutionScopes: observations }));
  return observations;
}
