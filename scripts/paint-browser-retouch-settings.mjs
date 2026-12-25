import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';

// R06b: retouch tools show Strength, Size and Feather; zero strength leaves pixels alone.
export async function verifyRetouchSettings(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const visible = (id) => page.locator('#' + id + 'Option').isVisible();
  const sum = () =>
    page.locator('#image').evaluate((canvas) =>
      canvas
        .getContext('2d')
        .getImageData(0, 0, canvas.width, canvas.height)
        .data.reduce((a, b) => a + b, 0),
    );
  async function stroke() {
    const box = await page.locator('#stage').boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width / 2 - 40, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 40, y, { steps: 8 });
    await page.mouse.up();
  }
  try {
    assert.equal(await visible('strength'), false, 'Brush has no Strength');
    await page.locator('.tools[data-paint-react] [data-tool="burn"]').click();
    for (const id of ['strength', 'size', 'feather']) assert.equal(await visible(id), true, id);
    for (const id of ['opacity', 'color']) assert.equal(await visible(id), false, id);
    const strength = page.locator('#strength');
    assert.equal(await strength.inputValue(), '15', 'Burn starts gently');
    await page.locator('.tools[data-paint-react] [data-tool="smoothing"]').click();
    assert.equal(await strength.inputValue(), '50', 'Smoothing starts in the middle');
    await strength.fill('40');
    await page.locator('.tools[data-paint-react] [data-tool="burn"]').click();
    assert.equal(await strength.inputValue(), '40', 'A chosen strength stays');
    const before = await sum();
    const end = Date.now() + 10000;
    while ((await sum()) === before) {
      assert.ok(Date.now() < end, 'Burn at 40% darkens the page');
      await stroke();
    }
    await page.locator('#undo').click();
    assert.equal(await sum(), before);
    await strength.fill('0');
    await stroke();
    assert.equal(await sum(), before, 'Zero strength leaves pixels unchanged');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
