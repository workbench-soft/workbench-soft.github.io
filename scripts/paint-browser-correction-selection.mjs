import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifySelectionColorCorrection(browser, url, axe) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
    locale: 'en-US',
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const project = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      for (let x = 0; x < 256; x++) {
        const value = Math.round(25 + (155 * x) / 255);
        ctx.fillStyle = 'rgb(' + value + ',' + value + ',' + value + ')';
        ctx.fillRect(x, 0, 1, 64);
      }
      return {
        format: 'workbench-paint',
        version: 1,
        width: 256,
        height: 64,
        active: 0,
        layers: [
          {
            name: 'Gradient',
            visible: true,
            locked: false,
            opacity: 1,
            blend: 'source-over',
            png: canvas.toDataURL('image/png'),
          },
        ],
      };
    });
    const open = async (data) => {
      await page.locator('#projectFile').setInputFiles({
        name: 'selection.paint.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(data)),
      });
      await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    };
    await open(project);
    const outside = await pixel(page, 10, 30);
    const inside = await pixel(page, 100, 30);
    await page.locator('[data-tool="rectSelect"]').click();
    await page.locator('#selectionFeather').fill('6');
    await drag(page, { x: 64, y: 7 }, { x: 192, y: 57 });
    await page.locator('#colorCorrection').click();
    const dialog = page.getByRole('dialog', { name: 'Color correction' });
    await dialog.getByText('Selected area').waitFor();
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await exposure.fill('1');
    await exposure.blur();
    await page.addScriptTag({ path: axe });
    const violations = await page.evaluate(async () => {
      const report = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return report.violations.map((entry) => entry.id);
    });
    assert.deepEqual(violations, [], 'Selection correction keyboard and screen-reader dialog');
    await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    assert.deepEqual(await pixel(page, 10, 30), outside, 'outside pixels unchanged');
    const corrected = await pixel(page, 100, 30);
    assert.ok(corrected[0] > inside[0], 'selected pixels corrected');
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 100, 30), inside);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 100, 30), corrected);
    const downloading = page.waitForEvent('download');
    await page.locator('#projectSave').click();
    const saved = JSON.parse((await readFile(await (await downloading).path())).toString());
    const correction = saved.layers[0].colorCorrection;
    assert.equal(saved.version, 2);
    assert.equal(correction.version, 2);
    assert.equal(correction.recipe.values.exposure, 1);
    assert.ok(Buffer.from(correction.mask.data, 'base64').some((value) => value > 0 && value < 255));
    assert.equal(saved.layers[0].png, project.layers[0].png, 'unmodified source survives export');
    await open(saved);
    assert.deepEqual(await pixel(page, 10, 30), outside);
    assert.deepEqual(await pixel(page, 100, 30), corrected);
    await page.locator('#colorCorrection').click();
    await dialog.getByText('Selected area').waitFor();
    assert.equal(await exposure.inputValue(), '1');
    await page.keyboard.press('Escape');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
