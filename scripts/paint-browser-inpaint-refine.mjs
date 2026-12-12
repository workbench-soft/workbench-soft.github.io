import assert from 'node:assert/strict';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';

async function generateReview(page) {
  await page.locator('#aiGenerate').focus();
  await page.keyboard.press('Enter');
  await page.locator('#aiPreview').waitFor();
  assert.equal(await page.locator('#aiGenerate').textContent(), 'Apply');
}

async function assertDiscarded(page, before) {
  await page.locator('#aiPreview').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('#aiDialog').isVisible(), true, 'floating dialog stays open');
  assert.equal(await page.locator('#aiGenerate').isEnabled(), true, 'repair can be restarted');
  assert.equal(await page.locator('#aiGenerate').textContent(), 'Repair');
  assert.equal(await page.locator('#aiMode').inputValue(), 'texture');
  assert.equal(await page.locator('#aiBlend').inputValue(), 'strong');
  const operationStatus = page.locator('#aiDialog').getByRole('status').and(page.locator('#aiStatus'));
  assert.match(await operationStatus.textContent(), /Preview discarded/);
  assert.deepEqual(await resourceArtwork(page), before, 'mask refinement leaves artwork and history unchanged');
}

export async function verifyFloatingReviewRefinement(page, { drag, at, alpha }, axe) {
  const before = await resourceArtwork(page);
  await page.locator('#aiMode').selectOption('texture');
  const audit = await createPaintAudit(page, axe);
  await generateReview(page);
  await page.locator('#inpaintMaskMode').selectOption('move');
  await drag(at(200, 150), at(200, 260));
  assert.equal(await alpha(200, 150), 0, 'original mask moved');
  assert.ok((await alpha(200, 260)) > 0, 'translated mask visible');
  await assertDiscarded(page, before);
  await audit('Floating Inpaint review discarded after mask move');
  await generateReview(page);
  await page.locator('#inpaintMaskMode').selectOption('subtract');
  await drag(at(200, 260), at(200, 260));
  assert.equal(await alpha(200, 260), 0, 'eraser subtracts from mask');
  assert.ok((await alpha(150, 260)) > 0, 'other mask pixels remain');
  await assertDiscarded(page, before);
}

export async function clearFloatingReview(page) {
  const before = await resourceArtwork(page);
  await generateReview(page);
  await page.locator('#inpaintClear').click();
  await assertDiscarded(page, before);
  await page.locator('#aiCancel').click();
}
