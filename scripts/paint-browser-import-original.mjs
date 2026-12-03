import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

export async function verifyImportOriginal(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const fixture = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 100;
      const project = {
        format: 'workbench-paint',
        version: 1,
        width: 100,
        height: 100,
        active: 0,
        layers: [
          { name: 'Base', visible: true, locked: false, opacity: 1, blend: 'source-over', png: canvas.toDataURL() },
        ],
      };
      canvas.width = 200;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f00';
      ctx.fillRect(0, 0, 200, 100);
      ctx.fillStyle = '#00f';
      ctx.fillRect(100, 0, 100, 100);
      return { project, png: canvas.toDataURL() };
    });
    const open = async (buffer) => {
      await page
        .locator('#projectFile')
        .setInputFiles({ name: 'import.paint.json', mimeType: 'application/json', buffer });
      await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    };
    const save = async () => {
      const pending = page.waitForEvent('download');
      await page.locator('#projectSave').click();
      return readFile(await (await pending).path());
    };
    await open(Buffer.from(JSON.stringify(fixture.project)));
    await page.locator('#layerFile').setInputFiles({
      name: 'original.png',
      mimeType: 'image/png',
      buffer: Buffer.from(fixture.png.split(',')[1], 'base64'),
    });
    await page.waitForFunction(() => document.querySelectorAll('#layerList .layer-row').length === 2);
    const saved = await save();
    const source = JSON.parse(saved.toString()).layers[1].originalRaster;
    assert.equal(source.width, 200);
    assert.equal(source.height, 100);
    assert.deepEqual(source.matrix, [0.5, 0, 0, 0.5, 0, 25]);
    assert.equal(source.png, fixture.png);
    await open(saved);
    const reopened = JSON.parse((await save()).toString()).layers[1].originalRaster;
    assert.deepEqual(reopened, source);
    await page.locator('[data-tool="transform"]').click();
    await page.locator('#stage').focus();
    await page.keyboard.press('Control+Shift+ArrowLeft');
    const smaller = JSON.parse((await save()).toString()).layers[1].originalRaster;
    assert.ok(smaller.matrix[0] < source.matrix[0], 'resize changes the affine scale');
    assert.equal(smaller.png, source.png);
    await page.locator('#stage').focus();
    await page.keyboard.press('Control+Shift+ArrowRight');
    const larger = JSON.parse((await save()).toString()).layers[1].originalRaster;
    assert.ok(Math.abs(larger.matrix[0] - source.matrix[0]) < 1e-8);
    assert.equal(larger.png, source.png);
    console.log('Layer import preserves the full-resolution original across project save and reload');
  } finally {
    await page.close();
  }
}
