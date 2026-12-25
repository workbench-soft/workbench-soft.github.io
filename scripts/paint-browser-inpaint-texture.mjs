import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { textureFixture, compareTexture } from './paint-browser-inpaint-texture-fixture.mjs';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

export async function verifyTextureRepair(browser, url, axe) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  const workers = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('worker', (worker) => workers.push(worker.url()));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const reference = await textureFixture(page);
    const before = await resourceArtwork(page);
    const initial = await compareTexture(page, reference);
    assert.equal(initial.different, 16, 'The imported image contains exactly the authored 4×4 defect');
    const audit = await createPaintAudit(page, axe);
    await page.locator('[data-tool="rectSelect"]').click();
    await drag(page, { x: 54, y: 40 }, { x: 70, y: 56 });
    await page.locator('#aiFillSelection').click();
    const dialog = page.locator('#aiDialog');
    await dialog.waitFor();
    await dialog.locator('#aiMode').selectOption('texture');
    await dialog.locator('#aiBlend').selectOption('off');
    const start = performance.now();
    await dialog.locator('#aiGenerate').click();
    const preview = dialog.locator('#aiPreview');
    await preview.waitFor();
    const durationMs = performance.now() - start;
    await preview.getByRole('img', { name: 'Before', exact: true }).waitFor();
    await preview.getByRole('img', { name: 'After', exact: true }).waitFor();
    assert.notEqual(
      await preview.locator('img').first().getAttribute('src'),
      await preview.locator('img').last().getAttribute('src'),
      'The before/after previews show different pixels',
    );
    assert.deepEqual(await resourceArtwork(page), before, 'Preview leaves artwork and history unchanged');
    await audit('Local texture repair preview');
    await page.waitForFunction(() => document.activeElement?.id === 'aiGenerate');
    assert.equal(await dialog.locator('#aiGenerate').textContent(), 'Apply');
    await page.keyboard.press('Enter');
    await dialog.waitFor({ state: 'hidden' });
    const result = await compareTexture(page, reference);
    assert.equal(result.different, 0, 'Actual donor reconstruction restores every RGBA pixel');
    assert.equal(result.pixels, 128 * 96);
    await page.locator('#undo').click();
    const undone = await resourceArtwork(page);
    await assertSamePng(page, undone.png, before.png, 'Undo restores the damaged image exactly');
    assert.equal(undone.layers, before.layers);
    await page.locator('#redo').click();
    assert.equal((await compareTexture(page, reference)).different, 0, 'Redo restores the repair');
    assert.ok(
      workers.some((path) => path.endsWith('/inpaint-worker.js')),
      'Actual local repair worker started',
    );
    assert.deepEqual(errors, [], 'No uncaught texture repair errors');
    console.log(JSON.stringify({ textureRepair: { durationMs, ...result, initial: initial.different } }));
  } finally {
    await page.close();
  }
}
