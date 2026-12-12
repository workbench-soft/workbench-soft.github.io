import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { verifyLayerDrag } from './paint-browser-layer-drag.mjs';

export async function verifyReactLayers(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    await page.locator('#layerBlend[data-paint-react]').waitFor();
    const list = page.locator('#layerList');
    const count = await list.locator('.layer-row').count();
    await page.locator('#layerAdd').click();
    assert.equal(await list.locator('.layer-row').count(), count + 1);
    const active = list.locator('[data-active="true"]');
    const visibility = active.getByRole('button', { name: /^Visibility of / });
    const lock = active.getByRole('button', { name: /^Lock / });
    await visibility.click();
    assert.equal(await visibility.getAttribute('aria-pressed'), 'false');
    await visibility.click();
    assert.equal(await visibility.getAttribute('aria-pressed'), 'true');
    await lock.click();
    assert.equal(await lock.getAttribute('aria-pressed'), 'true');
    await lock.click();
    assert.equal(await lock.getAttribute('aria-pressed'), 'false');
    await page.locator('#layerBlend').selectOption('multiply');
    assert.equal(await page.locator('#layerBlend').inputValue(), 'multiply');
    await page.locator('#layerOpacity').fill('40');
    assert.equal(await page.locator('#layerOpacityValue').textContent(), '40%');
    await page.locator('#undo').click();
    assert.equal(await page.locator('#layerOpacity').inputValue(), '100');
    await page.locator('#redo').click();
    assert.equal(await page.locator('#layerOpacity').inputValue(), '40');
    await page.locator('#layerRename').click();
    const dialog = page.getByRole('dialog', { name: 'Rename layer' });
    await dialog.waitFor();
    await dialog.getByRole('textbox', { name: 'Layer name' }).fill('Ink layer');
    await dialog.getByRole('button', { name: 'Rename', exact: true }).click();
    assert.equal(await active.locator('.layer-select span').textContent(), 'Ink layer');
    assert.equal(await page.locator('#layerRename').evaluate((el) => el === document.activeElement), true);
    await page.locator('#undo').click();
    assert.notEqual(await active.locator('.layer-select span').textContent(), 'Ink layer');
    await page.locator('#redo').click();
    await active.locator('.layer-select').dblclick();
    await dialog.getByRole('textbox', { name: 'Layer name' }).fill('Cancelled name');
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await active.locator('.layer-select span').textContent(), 'Ink layer');
    await verifyLayerDrag(page, list);
    // Track the real thumbnail canvases rather than component render counts.
    await page.evaluate(() => {
      const rows = [...document.querySelectorAll('#layerList .layer-row')];
      const original = CanvasRenderingContext2D.prototype.drawImage;
      const counts = new Map();
      CanvasRenderingContext2D.prototype.drawImage = function (...args) {
        if (this.canvas.classList.contains('layer-thumb')) {
          counts.set(this.canvas, (counts.get(this.canvas) ?? 0) + 1);
        }
        return original.apply(this, args);
      };
      window.paintThumbnailProbe = { rows, counts };
    });
    const order = () => list.locator('.layer-row').evaluateAll((rows) => rows.map((row) => row.dataset.layerId));
    const initialOrder = await order();
    await page.locator('#layerDown').click();
    assert.deepEqual(await order(), [...initialOrder.slice(1, 2), initialOrder[0], ...initialOrder.slice(2)]);
    assert.equal(
      await page.evaluate(() => {
        const { rows, counts } = window.paintThumbnailProbe;
        return counts.size === 0 && rows.every((row) => row.isConnected);
      }),
      true,
      'reordering preserves keyed rows and does not redraw thumbnails',
    );
    await page.locator('#layerUp').click();
    assert.deepEqual(await order(), initialOrder);
    await page.locator('[data-tool="brush"]').click();
    const size = await page.locator('#image').evaluate((canvas) => ({ w: canvas.width, h: canvas.height }));
    await drag(page, { x: size.w * 0.4, y: size.h * 0.5 }, { x: size.w * 0.6, y: size.h * 0.5 });
    const redraw = await page.evaluate(() => {
      const { counts } = window.paintThumbnailProbe;
      const thumbnail = document.querySelector('#layerList [data-active="true"] .layer-thumb');
      return {
        active: counts.get(thumbnail) ?? 0,
        others: [...counts.keys()].filter((key) => key !== thumbnail).length,
      };
    });
    assert.ok(redraw.active > 0, 'painting refreshes the active thumbnail');
    assert.equal(redraw.others, 0, 'painting does not redraw other thumbnails');
    console.log('React layer reorder retains rows and only the edited thumbnail redraws');
    const name = active.locator('.layer-select');
    await name.focus();
    await page.locator('#layerDelete').evaluate((button) => button.click());
    assert.equal(await list.locator('.layer-row').count(), count);
    assert.equal(
      await list.locator('[data-active="true"] .layer-select').evaluate((button) => button === document.activeElement),
      true,
    );
  } finally {
    await page.close();
  }
}
