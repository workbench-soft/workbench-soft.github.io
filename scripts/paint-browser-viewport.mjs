import assert from 'node:assert/strict';

async function scroll(page) {
  return page.locator('#stage').evaluate((stage) => {
    const x = () => new DOMMatrix(stage.style.transform).m41;
    const before = x();
    document
      .querySelector('#viewport')
      .dispatchEvent(new WheelEvent('wheel', { deltaY: -80, shiftKey: true, bubbles: true, cancelable: true }));
    return { before, immediate: x() };
  });
}

export async function verifyViewportMotion(browser, url) {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.goto(url);
      await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
      const stage = page.locator('#stage');
      const raster = page.locator('#rasterSurface');
      const original = await raster.getAttribute('style');
      const pixels = () => page.locator('#image').evaluate((canvas) => canvas.toDataURL());
      const beforePixels = await pixels();
      const { before, immediate } = await scroll(page);
      assert.equal(immediate, reducedMotion === 'reduce' ? before + 80 : before);
      await page.waitForFunction((target) => {
        const stage = document.querySelector('#stage');
        return Math.abs(new DOMMatrix(stage.style.transform).m41 - target) < 0.01;
      }, before + 80);
      await stage.focus();
      // Arrows alone aim the drawing tools, so Space makes them pan.
      await page.keyboard.down('Space');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.up('Space');
      await page.waitForFunction((target) => {
        return Math.abs(new DOMMatrix(document.querySelector('#stage').style.transform).m41 - target) < 0.01;
      }, before + 40);
      assert.equal(await raster.getAttribute('style'), original, 'panning does not resize the raster');
      assert.equal(await pixels(), beforePixels, 'panning never modifies document pixels');
      assert.deepEqual(errors, [], 'No viewport runtime errors');
    } finally {
      await page.close();
    }
  }
  console.log('Paint viewport smooth scroll, keyboard navigation, reduced motion and pixel integrity passed');
}
