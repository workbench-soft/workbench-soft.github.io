import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifyCombinedHistory(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const tool = (name) => page.locator('[data-tool="' + name + '"]').click();
  const snapshot = () =>
    page.locator('#image').evaluate((c) => Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data));
  const states = [];
  const checkpoint = async () => states.push(await snapshot());
  const matches = async (expected, label) => {
    const actual = await snapshot();
    assert.equal(actual.length, expected.length);
    const error = actual.reduce((max, value, i) => Math.max(max, Math.abs(value - expected[i])), 0);
    assert.ok(error <= 1, label + ': maximum channel difference ' + error);
  };
  const open = async (buffer) => {
    await page.locator('#projectFile').setInputFiles({
      name: 'combined.paint.json',
      mimeType: 'application/json',
      buffer,
    });
    await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
  };
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const project = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = c.height = 100;
      c.getContext('2d').fillStyle = '#fff';
      c.getContext('2d').fillRect(0, 0, 100, 100);
      const layer = { visible: true, locked: false, opacity: 1, blend: 'source-over' };
      const base = { ...layer, name: 'Paper', png: c.toDataURL() };
      c.getContext('2d').clearRect(0, 0, 100, 100);
      return {
        format: 'workbench-paint',
        version: 1,
        width: 100,
        height: 100,
        active: 1,
        layers: [base, { ...layer, name: 'Ink', png: c.toDataURL() }],
      };
    });
    await open(Buffer.from(JSON.stringify(project)));
    await checkpoint();
    await tool('brush');
    await page.locator('#size').fill('12');
    await page.locator('#color').fill('#ff0000');
    await page.locator('#opacity').fill('100');
    await page.locator('#brushFeather').fill('0');
    await drag(page, { x: 20, y: 30 }, { x: 70, y: 30 });
    assert.deepEqual(await pixel(page, 45, 30), [255, 0, 0, 255]);
    await checkpoint();
    await tool('pencil');
    await page.locator('#color').fill('#0000ff');
    await drag(page, { x: 20, y: 60 }, { x: 70, y: 60 });
    await checkpoint();
    assert.notDeepEqual(states[2], states[1], 'pencil changes the document');
    await tool('rectSelect');
    await drag(page, { x: 35, y: 20 }, { x: 55, y: 40 });
    await tool('eraser');
    await page.locator('#size').fill('24');
    await drag(page, { x: 20, y: 30 }, { x: 70, y: 30 });
    assert.deepEqual(await pixel(page, 45, 30), [255, 255, 255, 255]);
    assert.deepEqual(await pixel(page, 25, 30), [255, 0, 0, 255]);
    await page.locator('#deselect').click();
    await checkpoint();
    await page.locator('#layerDuplicate').click();
    await checkpoint();
    await tool('transform');
    await page.locator('#stage').focus();
    await page.keyboard.press('Shift+ArrowRight');
    await checkpoint();
    await page.locator('#layerBlend').selectOption('multiply');
    await checkpoint();
    for (let i = states.length - 2; i >= 0; i--) {
      await page.locator('#undo').click();
      await matches(states[i], 'Undo ' + i);
    }
    assert.equal(await page.locator('#layerList .layer-row').count(), 2);
    for (let i = 1; i < states.length; i++) {
      await page.locator('#redo').click();
      await matches(states[i], 'Redo ' + i);
    }
    assert.equal(await page.locator('#layerList .layer-row').count(), 3);
    const downloading = page.waitForEvent('download');
    await page.locator('#projectSave').click();
    const saved = await readFile(await (await downloading).path());
    const decoded = JSON.parse(saved.toString());
    assert.equal(decoded.layers[2].blend, 'multiply');
    assert.ok(decoded.layers[2].originalRaster);
    const keys = decoded.layers.map((layer) => layer.layerKey);
    assert.ok(
      keys.every((key) => /^[a-f0-9]{32}$/.test(key)),
      'persistent layer keys',
    );
    assert.equal(new Set(keys).size, keys.length, 'duplicate layer gets a distinct key');
    await open(saved);
    await matches(states.at(-1), 'Saved project reopened');
    const secondDownload = page.waitForEvent('download');
    await page.locator('#projectSave').click();
    const reopened = JSON.parse((await readFile(await (await secondDownload).path())).toString());
    assert.deepEqual(
      reopened.layers.map((layer) => layer.layerKey),
      keys,
      'layer keys survive project reopen',
    );
    assert.deepEqual(errors, []);
    console.log('Combined brush, pencil, masked eraser, layers, transform, history and project roundtrip passed');
  } finally {
    await page.close();
  }
}
