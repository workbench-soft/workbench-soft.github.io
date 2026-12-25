import assert from 'node:assert/strict';

// Safari selected 137 and more characters of the page while a canvas drag left the canvas.
export async function verifyNativeSelection(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    for (const tool of ['rectSelect', 'brush']) {
      await page.locator(`[data-tool="${tool}"]`).click();
      for (const [x, y] of [
        [1200, 500],
        [640, 20],
        [20, 500],
        [640, 880],
      ]) {
        const stage = await page.locator('#stage').boundingBox();
        await page.mouse.move(stage.x + 80, stage.y + 80);
        await page.mouse.down();
        await page.mouse.move(x, y, { steps: 8 });
        const text = await page.evaluate(() => String(getSelection()));
        await page.mouse.up();
        assert.equal(text, '', `A ${tool} drag to ${x},${y} selects no text of the page`);
      }
    }
    console.log('Canvas drags select no text of the page');
  } finally {
    await page.close();
  }
}
