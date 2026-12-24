import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { verifyAutoProposal, verifyAutoInteractions } from './paint-browser-correction-auto.mjs';
import { verifyBacklitAuto } from './paint-browser-correction-auto-proposal.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

export async function verifyColorCorrection(browser, url, axe) {
  await verifyAutoInteractions(browser, url, axe);
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
    locale: 'en-US',
  });
  const pixel = () =>
    page.locator('#image').evaluate((canvas) => Array.from(canvas.getContext('2d').getImageData(100, 20, 1, 1).data));
  const open = async (project) => {
    await page.locator('#projectFile').setInputFiles({
      name: 'correction.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
  };
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const fixture = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      for (let x = 0; x < 256; x++) {
        const n = Math.round(25 + (x * 155) / 255);
        ctx.fillStyle = 'rgb(' + n + ',' + n + ',' + n + ')';
        ctx.fillRect(x, 0, 1, 64);
      }
      return {
        format: 'workbench-paint',
        version: 1,
        width: 256,
        height: 64,
        active: 0,
        layers: [
          { name: 'Gradient', visible: true, locked: false, opacity: 1, blend: 'source-over', png: canvas.toDataURL() },
        ],
      };
    });
    await open(fixture);
    const original = await pixel();
    await page.locator('#colorCorrection').click();
    const dialog = page.getByRole('dialog', { name: 'Color correction' });
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await verifyAutoProposal(page, dialog, exposure);
    assert.ok(
      await dialog
        .getByText(/Before: 0 · After:.*\(\+/)
        .first()
        .isVisible(),
    );
    await exposure.fill('0.5');
    await exposure.blur();
    assert.equal(await exposure.inputValue(), '0.5');
    await dialog.getByRole('button', { name: 'Before', exact: true }).click();
    await dialog.getByRole('button', { name: 'After', exact: true }).click();
    await page.addScriptTag({ path: axe });
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return result.violations.map((item) => item.id);
    });
    assert.deepEqual(violations, []);
    await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    const corrected = await pixel();
    assert.notDeepEqual(corrected, original);
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(), original);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(), corrected);
    const downloading = page.waitForEvent('download');
    await page.locator('#projectSave').click();
    const saved = JSON.parse((await readFile(await (await downloading).path())).toString());
    assert.equal(saved.version, 2);
    assert.equal(saved.layers[0].colorCorrection.recipe.values.exposure, 0.5);
    await assertSamePng(page, saved.layers[0].png, fixture.layers[0].png, 'original raster preserved');
    await open(saved);
    assert.deepEqual(await pixel(), corrected);
    await page.locator('#colorCorrection').click();
    assert.equal(await exposure.inputValue(), '0.5');
    await exposure.fill('1.2');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.deepEqual(await pixel(), corrected);
    await verifyBacklitAuto(page, dialog, open);
    console.log('Local color correction: Auto, manual, accessibility, history and project roundtrip passed');
  } finally {
    await page.close();
  }
}
