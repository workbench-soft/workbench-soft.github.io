import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { liquifyEditorProject } from './paint-browser-liquify-project.mjs';

// R06c: Healing brush takes its source from Set anchor, without Alt, as a touch user would.
export async function verifyRetouchHealingSource(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const pixels = () =>
    page
      .locator('#image')
      .evaluate((canvas) => [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data]);
  const status = () => page.locator('#status').innerText();
  async function at(fx, fy) {
    const box = await page.locator('#image').boundingBox();
    return [box.x + box.width * fx, box.y + box.height * fy];
  }
  async function stroke() {
    const [x, y] = await at(0.65, 0.5);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 30, y, { steps: 6 });
    await page.mouse.up();
  }
  try {
    await openCombinedProject(page, Buffer.from(JSON.stringify(await liquifyEditorProject(page))));
    const original = await pixels();
    await page.locator('.tools[data-paint-react] [data-tool="healing"]').click();
    const sample = page.locator('#sample');
    await sample.waitFor({ state: 'visible' });
    // The tools load on first pick; their ready message would replace a hint shown earlier.
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor({ timeout: 15000 });
    await stroke();
    assert.match(await status(), /choose the source first/);
    assert.deepEqual(await pixels(), original, 'No stroke without a source');
    await sample.click();
    assert.equal(await sample.getAttribute('aria-pressed'), 'true');
    const [sx, sy] = await at(0.2, 0.5);
    await page.mouse.click(sx, sy);
    assert.match(await status(), /Source set/);
    assert.deepEqual(await pixels(), original, 'Picking the source leaves pixels alone');
    const end = Date.now() + 10000;
    while (JSON.stringify(await pixels()) === JSON.stringify(original)) {
      assert.ok(Date.now() < end, 'A healing stroke changes the image');
      await stroke();
    }
    await page.locator('#undo').click();
    assert.deepEqual(await pixels(), original, 'Undo restores the image');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
