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
    await verifyDragRelease(page);
    console.log('Canvas drags select no text of the page');
  } finally {
    await page.close();
  }
}

async function verifyDragRelease(page) {
  await page.locator('[data-tool="rectSelect"]').click();
  const stage = await page.locator('#stage').boundingBox();
  const ellipse = page.locator('[data-tool="ellipseSelect"]');
  const button = await ellipse.boundingBox();
  await page.mouse.move(stage.x + 80, stage.y + 80);
  await page.mouse.down();
  await page.mouse.move(Math.floor(button.x + button.width / 2), Math.floor(button.y + button.height / 2), {
    steps: 8,
  });
  await page.mouse.up();
  assert.equal(await ellipse.getAttribute('aria-pressed'), 'false', 'A canvas drag does not press the tool under it');
  assert.equal(
    await page.locator('#stage').evaluate((stage) => stage === document.activeElement),
    true,
    'The canvas keeps focus after a drag',
  );
  await ellipse.click();
  assert.equal(await ellipse.getAttribute('aria-pressed'), 'true', 'A direct click still selects the tool');
}
