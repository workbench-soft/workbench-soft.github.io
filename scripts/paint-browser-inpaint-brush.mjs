import assert from 'node:assert/strict';

export async function verifyInpaintBrush(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.locator('#aiInpaint').click();
    assert.equal(await page.locator('#aiInpaint').getAttribute('aria-pressed'), 'true');
    await page.locator('#size').evaluate((el) => {
      el.value = '64';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const canvas = page.locator('#image');
    const original = await canvas.evaluate((el) => el.toDataURL());
    const box = await canvas.boundingBox();
    const { width, height } = await canvas.evaluate((el) => ({ width: el.width, height: el.height }));
    const at = (x, y) => ({ x: box.x + (x / width) * box.width, y: box.y + (y / height) * box.height });
    const alpha = (x, y) =>
      page.locator('#overlay').evaluate((el, [x, y]) => el.getContext('2d').getImageData(x, y, 1, 1).data[3], [x, y]);
    async function drag(a, b) {
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(b.x, b.y, { steps: 10 });
      await page.mouse.up();
    }
    await drag(at(150, 150), at(250, 150));
    assert.ok(await page.locator('#aiDialog').isVisible(), 'floating prompt appears after stroke');
    assert.equal(await page.locator('#aiDialog').evaluate((el) => el.matches(':modal')), false);
    if (process.env.PAINT_BROWSER_DIST === '1') {
      assert.equal(await page.locator('#aiDialog[data-paint-react]').count(), 1);
      assert.equal(await page.locator('#aiDialog[data-paint-modal]').count(), 0);
    }
    await page.locator('#aiMode').selectOption('texture');
    assert.equal(await page.locator('#aiBlendField').isVisible(), true);
    assert.match(await page.locator('#aiModeGuide').textContent(), /matching intact background/);
    await page.locator('#aiBlend').selectOption('strong');
    await page.locator('#aiMode').selectOption('local');
    assert.equal(await page.locator('#aiBlendField').isVisible(), false);
    await page.locator('#aiMode').selectOption('texture');
    assert.equal(await page.locator('#aiBlend').inputValue(), 'strong');
    await page.locator('#aiMode').selectOption('local');
    assert.ok((await alpha(200, 150)) > 0, 'mask is visible');
    assert.equal(await canvas.evaluate((el) => el.toDataURL()), original, 'brush changes mask, not image');
    await page.locator('#inpaintMaskMode').selectOption('move');
    await drag(at(200, 150), at(200, 260));
    assert.equal(await alpha(200, 150), 0, 'original mask moved');
    assert.ok((await alpha(200, 260)) > 0, 'translated mask visible');
    await page.locator('#inpaintMaskMode').selectOption('subtract');
    await drag(at(200, 260), at(200, 260));
    assert.equal(await alpha(200, 260), 0, 'eraser subtracts from mask');
    assert.ok((await alpha(150, 260)) > 0, 'other mask pixels remain');
    assert.equal(await canvas.evaluate((el) => el.toDataURL()), original, 'mask edits are nondestructive');
    const title = await page.locator('#aiTitle').boundingBox();
    const dialog = await page.locator('#aiDialog').boundingBox();
    await drag({ x: title.x + 10, y: title.y + 10 }, { x: title.x - 40, y: title.y + 10 });
    const moved = await page.locator('#aiDialog').boundingBox();
    assert.ok(moved.x < dialog.x, 'prompt can be dragged');
    const coverage = await page.evaluate(async () => {
      const { featherMask } = await import(new URL('./modules/inpaint-mask.js', location.href).href);
      const mask = document.createElement('canvas');
      mask.width = mask.height = 100;
      const ctx = mask.getContext('2d');
      ctx.fillRect(20, 20, 60, 60);
      const feathered = featherMask(mask, 5).getContext('2d');
      return [19, 20, 50].map((x) => feathered.getImageData(x, 50, 1, 1).data[3]);
    });
    assert.equal(coverage[0], 0, 'pixels outside hard mask stay unchanged');
    assert.ok(coverage[1] > 0 && coverage[1] < coverage[2], 'edge fades into original');
    assert.equal(coverage[2], 255, 'interior fully covered');
    await page.locator('#aiCancel').click();
    await page.locator('#inpaintClear').click();
    assert.equal(await alpha(150, 260), 0, 'clear mask');
    await page.locator('[data-tool="rectSelect"]').click();
    await drag(at(100, 100), at(200, 200));
    await page.locator('#aiFillSelection').click();
    await page.locator('#aiDialog').waitFor();
    if (process.env.PAINT_BROWSER_DIST === '1') {
      assert.equal(await page.locator('#aiDialog[data-paint-modal]').count(), 1);
    }
    const undoDisabled = await page.locator('#undo').isDisabled();
    await page.locator('#aiGenerate').click();
    await page.locator('#aiPreview').waitFor();
    assert.equal(await canvas.evaluate((el) => el.toDataURL()), original, 'preview leaves artwork unchanged');
    assert.equal(await page.locator('#undo').isDisabled(), undoDisabled, 'preview adds no history');
    await page.keyboard.press('Escape');
    await page.locator('#aiDialog').waitFor({ state: 'hidden' });
    assert.equal(await canvas.evaluate((el) => el.toDataURL()), original, 'Escape discards preview');
    assert.deepEqual(errors, [], 'no browser errors');
  } finally {
    await page.close();
  }
}
