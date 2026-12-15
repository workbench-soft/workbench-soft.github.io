import assert from 'node:assert/strict';

async function assertPersistentDropCue(page) {
  const cue = page.locator('#photoDropHint');
  await cue.waitFor();
  const viewport = page.locator('#viewport');
  const bounds = await cue.boundingBox();
  const canvas = await viewport.boundingBox();
  const size = page.viewportSize();
  assert.ok(bounds && canvas && size, 'Drop cue and drawing viewport have visible bounds');
  assert.ok(bounds.y >= canvas.y + canvas.height - 1, 'Persistent cue does not cover the artwork');
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= size.width + 1);
  assert.ok(bounds.y + bounds.height <= size.height + 1);
  assert.equal(await viewport.evaluate((element) => getComputedStyle(element).outlineStyle), 'dashed');
  assert.equal(await cue.textContent().then((text) => text.trim()), 'Drop images onto canvas');
  assert.ok((await page.locator('#stage').getAttribute('aria-describedby')).split(' ').includes('photoDropHint'));
}

export async function verifyPhotoDropZone(browser, url) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    const button = page.getByRole('button', { name: 'Drop images here or choose a photo' });
    await button.waitFor();
    await assertPersistentDropCue(page);
    const bounds = await button.boundingBox();
    assert.ok(bounds && bounds.height >= 44 && bounds.width >= 44 && bounds.x >= 0 && bounds.x + bounds.width <= 390);
    const viewport = page.locator('#viewport');
    const feedback = page.locator('#photoDropFeedback');
    const text = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      transfer.setData('text/plain', 'not a file');
      return transfer;
    });
    await viewport.dispatchEvent('dragover', { dataTransfer: text });
    assert.equal(await feedback.isVisible(), false);
    const dataTransfer = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['example'], 'photo.png', { type: 'image/png' }));
      return transfer;
    });
    await viewport.dispatchEvent('dragover', { dataTransfer });
    await feedback.waitFor();
    await viewport.dispatchEvent('dragleave', { dataTransfer });
    await feedback.waitFor({ state: 'hidden' });
    await button.focus();
    const chooser = page.waitForEvent('filechooser');
    await button.press('Enter');
    const file = await chooser;
    const png = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 24;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f00';
      ctx.fillRect(0, 0, 32, 24);
      return canvas.toDataURL().split(',')[1];
    });
    await file.setFiles({ name: 'picker-photo.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
    await page.waitForFunction(() => document.getElementById('image').width === 32);
    await button.waitFor({ state: 'hidden' });
    await assertPersistentDropCue(page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
  const drawing = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await drawing.goto(url);
    const button = drawing.locator('#photoDropZone');
    await button.waitFor();
    await drawing.locator('#stage').click({ position: { x: 30, y: 30 } });
    await button.waitFor({ state: 'hidden' });
    await assertPersistentDropCue(drawing);
  } finally {
    await drawing.close();
  }
}
