import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifySelectionMove(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const png = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 100;
      const c = canvas.getContext('2d');
      c.fillStyle = '#0000ff';
      c.fillRect(0, 0, 100, 100);
      c.fillStyle = '#00ff00';
      c.fillRect(60, 0, 40, 100);
      c.fillStyle = '#4000bf';
      c.fillRect(20, 19, 20, 1);
      c.fillStyle = '#ff0000';
      c.fillRect(20, 20, 20, 20);
      c.fillStyle = '#0000ff';
      c.fillRect(23, 23, 14, 14);
      c.fillStyle = '#ff00ff';
      c.fillRect(20, 70, 15, 15);
      return canvas.toDataURL('image/png');
    });
    const project = {
      format: 'workbench-paint',
      version: 1,
      width: 100,
      height: 100,
      active: 0,
      layers: [{ name: 'Ring', png, visible: true, locked: false, opacity: 1, blend: 'source-over' }],
    };
    await page.locator('#projectFile').setInputFiles({
      name: 'selection-move.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
    await page.waitForFunction(() => document.getElementById('image').width === 100);
    await page.locator('#snapEnabled').uncheck(); // Alt used to bypass snapping; Move now stays active.
    await page.locator('#stage').press('q');
    assert.equal(await page.locator('[data-tool="smart"]').getAttribute('aria-pressed'), 'true');
    await page.locator('#smartX').fill('21');
    await page.locator('#smartY').fill('21');
    await page.locator('#smartSelectPoint').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('Object selected.'));
    assert.equal(await page.locator('[data-tool="transform"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#layerList .layer-row').count(), 1, 'selection alone does not change document');
    assert.equal(await page.locator('#stage').evaluate((el) => document.activeElement === el), true);
    await drag(page, { x: 30, y: 30 }, { x: 70, y: 50 });
    assert.equal(await page.locator('[data-tool="smart"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#layerList .layer-row').count(), 2);
    assert.equal(await page.locator('#layerList [data-active="true"] .layer-select span').textContent(), 'Ring');
    assert.deepEqual(await pixel(page, 21, 21), [0, 0, 255, 255], 'source repaired');
    assert.deepEqual(await pixel(page, 25, 19), [0, 0, 255, 255], 'faint source outline removed');
    assert.deepEqual(await pixel(page, 65, 39), [64, 191, 0, 255], 'antialiased edge uses destination background');
    assert.deepEqual(await pixel(page, 61, 41), [255, 0, 0, 255], 'foreground moves');
    assert.deepEqual(await pixel(page, 70, 50), [0, 255, 0, 255], 'hole reveals destination, not old background');
    await page.locator('#undo').click();
    assert.equal(await page.locator('#layerList .layer-row').count(), 1, 'one undo restores the whole move');
    assert.deepEqual(await pixel(page, 21, 21), [255, 0, 0, 255]);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 70, 50), [0, 255, 0, 255]);
    await page.locator('#smartX').fill('61');
    await page.locator('#smartY').fill('41');
    await page.locator('#smartSelectPoint').click();
    assert.equal(
      await page.locator('#layerList [data-active="true"] .layer-select span').textContent(),
      'Ring selection',
    );
    assert.equal(await page.locator('[data-tool="transform"]').getAttribute('aria-pressed'), 'true');
    await page.keyboard.press('Shift+ArrowRight');
    assert.deepEqual(await pixel(page, 61, 41), [0, 255, 0, 255], 'keyboard moves source away');
    assert.deepEqual(await pixel(page, 71, 41), [255, 0, 0, 255], 'keyboard moves by ten pixels');
    assert.equal(await page.locator('#layerList .layer-row').count(), 2, 'repeat move reuses object layer');
    assert.equal(await page.locator('[data-tool="smart"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#layerList [data-active="true"] .layer-select span').textContent(), 'Ring');
    await page.locator('#smartX').fill('22');
    await page.locator('#smartY').fill('72');
    await page.locator('#smartSelectPoint').click();
    await page.waitForFunction(() => document.getElementById('status').textContent.includes('Object selected.'));
    assert.equal(await page.locator('#layerList .layer-row').count(), 2, 'next object recognized on source');
    await page.locator('#stage').focus();
    await page.keyboard.press('Control+z');
    assert.deepEqual(await pixel(page, 61, 41), [255, 0, 0, 255], 'keyboard move undo');
    await page.locator('[data-tool="transform"]').click();
    await page.locator('#stage').focus();
    await page.keyboard.down('Alt');
    assert.equal(await page.locator('[data-tool="smart"]').getAttribute('aria-pressed'), 'true');
    await page.keyboard.up('Alt');
    assert.equal(await page.locator('[data-tool="transform"]').getAttribute('aria-pressed'), 'true');
    assert.deepEqual(errors, []);
    console.log('Direct Smart Selection move, repaired source, transparent holes and Alt passed');
  } finally {
    await page.close();
  }
}
