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
    const large = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 2000;
      const base = canvas.toDataURL();
      canvas.width = 4000;
      const c = canvas.getContext('2d');
      c.fillStyle = '#f00';
      c.fillRect(0, 0, canvas.width, canvas.height);
      return { base, original: canvas.toDataURL() };
    });
    const largeProject = {
      ...fixture.project,
      width: 2000,
      height: 2000,
      layers: [{ ...fixture.project.layers[0], png: large.base }],
    };
    await open(Buffer.from(JSON.stringify(largeProject)));
    for (let i = 0; i < 2; i++) {
      await page.locator('#layerFile').setInputFiles({
        name: 'large-' + i + '.png',
        mimeType: 'image/png',
        buffer: Buffer.from(large.original.split(',')[1], 'base64'),
      });
      await page.waitForFunction((count) => document.querySelectorAll('#layerList .layer-row').length === count, i + 2);
    }
    await page.locator('#layerAdd').click();
    assert.equal(await page.locator('#layerList .layer-row').count(), 4, 'exact 32 MP layer budget is allowed');
    await page.locator('#layerAdd').click();
    assert.equal(
      await page.locator('#layerList .layer-row').count(),
      4,
      'retained original surfaces count toward limit',
    );
    assert.match(await page.locator('#status').textContent(), /Layer limit reached/);
    console.log('Retained original raster budget enforced for subsequent layer creation');
    console.log('Layer import preserves the full-resolution original across project save and reload');
  } finally {
    await page.close();
  }
}
