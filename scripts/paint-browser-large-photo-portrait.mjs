import assert from 'node:assert/strict';
import { pixel } from './paint-browser-move.mjs';

async function portraitJpeg(page) {
  const encoded = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 5504;
    canvas.height = 8256;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#244e78');
    gradient.addColorStop(1, '#90be6d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#dc462b';
    ctx.fillRect(canvas.width - 128, canvas.height - 128, 128, 128);
    const jpeg = canvas.toDataURL('image/jpeg', 0.95).split(',')[1];
    canvas.width = canvas.height = 0;
    return jpeg;
  });
  return Buffer.from(encoded, 'base64');
}

async function holdImageDecode(page) {
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = async function () {
      if (this.src.startsWith('blob:')) {
        HTMLImageElement.prototype.decode = decode;
        await new Promise((resolve) => {
          window.releasePaintPhotoDecode = resolve;
        });
      }
      return decode.call(this);
    };
  });
}

export async function verifyLargePortraitPhoto(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const jpeg = await portraitJpeg(page);
    await holdImageDecode(page);
    await page
      .locator('#file')
      .setInputFiles({ name: 'nikon-d850-portrait.jpg', mimeType: 'image/jpeg', buffer: jpeg });
    await page.waitForFunction(() => typeof window.releasePaintPhotoDecode === 'function');
    const progress = page.getByRole('progressbar', { name: 'Image import progress' });
    await progress.waitFor();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const box = await progress.boundingBox();
      assert.ok(box && box.width > 0 && box.x >= 0 && box.x + box.width <= width + 1, 'Loader fits ' + width);
      assert.equal(await page.locator('#image').evaluate((canvas) => canvas.width), 960, 'Old artwork remains');
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await progress.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#imageImportMessage').textContent(), 'Opening image…');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await progress.waitFor();
    // A real keyboard/pointer action must complete before releasing decode.
    await page.locator('[data-tool="hand"]').click();
    assert.equal(await page.locator('[data-tool="hand"]').getAttribute('aria-pressed'), 'true');
    await page.evaluate(() => window.releasePaintPhotoDecode());
    await page.waitForFunction(
      () => document.getElementById('image').width === 5504 && document.getElementById('image').height === 8256,
      undefined,
      { timeout: 60_000 },
    );
    await progress.waitFor({ state: 'hidden' });
    const corner = await pixel(page, 5503, 8255);
    assert.ok(corner[0] > 190 && corner[1] < 100 && corner[2] < 100 && corner[3] === 255);
    assert.deepEqual(errors, []);
    console.log('D850 portrait file picker, responsive loading, reduced motion and full-resolution corner passed');
  } finally {
    await page.close();
  }
}
