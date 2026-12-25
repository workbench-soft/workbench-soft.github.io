import assert from 'node:assert/strict';
import { textureFixture } from './paint-browser-inpaint-texture-fixture.mjs';
import { drag } from './paint-browser-move.mjs';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

async function routeLauncher(page, url) {
  const payloads = [];
  await page.route(new URL('ai/status', url).href, (route) => route.fulfill({ json: { available: true } }));
  const data = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
    const context = canvas.getContext('2d');
    context.fillStyle = '#3377aa';
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL().split(',')[1];
  });
  await page.route(new URL('ai/inpaint', url).href, (route) => {
    const request = route.request();
    assert.equal(request.method(), 'POST');
    assert.equal(request.headers()['content-type'], 'application/json');
    const payload = request.postDataJSON();
    assert.ok(payload.image && payload.mask, 'The request includes the captured crop and mask');
    payloads.push(payload);
    return payloads.length === 1
      ? route.fulfill({ contentType: 'application/json', body: '{' })
      : route.fulfill({ json: { image: { mimeType: 'image/png', data } } });
  });
  return payloads;
}

export async function verifyPrivateInpaintRetry(browser, url, axe) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await textureFixture(page);
    const payloads = await routeLauncher(page, url);
    const before = await resourceArtwork(page);
    const audit = await createPaintAudit(page, axe);
    await page.locator('[data-tool="rectSelect"]').click();
    await drag(page, { x: 54, y: 40 }, { x: 70, y: 56 });
    await page.locator('#aiFillSelection').click();
    await page.waitForFunction(() => !document.querySelector('#aiGeminiOption').disabled);
    await page.locator('#aiMode').selectOption('gemini');
    if (process.env.PAINT_BROWSER_DIST === '1') {
      assert.equal(await page.locator('#aiMode').getAttribute('aria-describedby'), 'aiModeGuide');
      assert.equal(await page.locator('#aiModeGuide').getAttribute('role'), 'status');
    }
    assert.match(
      await page.locator('#aiModeGuide').textContent(),
      /selected region and surrounding context are uploaded/,
    );
    assert.equal(payloads.length, 0, 'Choosing a method does not send artwork');
    const prompt = 'Replace the defect with blue background';
    await page.locator('#aiPrompt').fill(prompt);
    const generate = page.locator('#aiGenerate');
    const preview = page.locator('#aiPreview');
    await generate.press('Enter');
    await page.waitForFunction(() => document.querySelector('#aiStatus').textContent.includes('invalid image'));
    assert.equal(await preview.isVisible(), false);
    assert.deepEqual(await resourceArtwork(page), before, 'Malformed replies leave artwork and history unchanged');
    await audit('Private Inpaint reply error');
    await generate.press('Enter');
    await preview.getByRole('img', { name: 'Before', exact: true }).waitFor();
    await preview.getByRole('img', { name: 'After', exact: true }).waitFor();
    assert.deepEqual(await resourceArtwork(page), before, 'The successful retry only stages a preview');
    assert.equal(payloads.length, 2, 'A retry posts exactly one new request');
    assert.equal(payloads[0].prompt, prompt);
    assert.deepEqual(payloads[1], payloads[0], 'The retry keeps the prompt, crop and mask');
    await audit('Private Inpaint retry preview');
    assert.equal(await generate.textContent(), 'Apply');
    await generate.press('Enter');
    await page.locator('#aiDialog').waitFor({ state: 'hidden' });
    assert.notEqual((await resourceArtwork(page)).png, before.png);
    await page.locator('#undo').click();
    await assertSamePng(
      page,
      (await resourceArtwork(page)).png,
      before.png,
      'Undo restores exactly the original artwork',
    );
    assert.deepEqual(errors, [], 'No uncaught browser errors');
  } finally {
    await page.close();
  }
}
