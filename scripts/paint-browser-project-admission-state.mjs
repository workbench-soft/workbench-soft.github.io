import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { drag } from './paint-browser-move.mjs';

export async function saveAdmissionProject(page) {
  const downloading = page.waitForEvent('download');
  await page.locator('#projectSave').click();
  return JSON.parse((await readFile(await (await downloading).path())).toString());
}

export async function readAdmissionPixels(page) {
  return page.locator('#image').evaluate((canvas) => ({
    width: canvas.width,
    height: canvas.height,
    pixels: Array.from(canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data),
  }));
}

export async function admissionSnapshot(page) {
  return {
    project: await saveAdmissionProject(page),
    image: await readAdmissionPixels(page),
    undo: await page.locator('#undo').isEnabled(),
    redo: await page.locator('#redo').isEnabled(),
  };
}

export async function openAdmissionFile(page, project, name = 'admission.paint.json') {
  await page.locator('#projectFile').setInputFiles({
    name,
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
}

export async function assertAdmissionRejected(page, before, attempt, recent = false) {
  const decodeCalls = await page.evaluate(() => window.paintAdmissionDecodeCalls);
  await attempt();
  await page.waitForFunction(() => /PNG/i.test(document.querySelector('#status').textContent));
  if (recent) {
    await page.waitForFunction(() => /PNG/i.test(document.querySelector('#recentMessage').textContent));
    assert.equal(await page.locator('#recoveryPanel').isVisible(), true, 'failed recovery remains reviewable');
    await page.locator('#recentClose').click();
  }
  assert.equal(
    await page.evaluate(() => window.paintAdmissionDecodeCalls),
    decodeCalls,
    'invalid project images never reach the browser decoder',
  );
  assert.deepEqual(await admissionSnapshot(page), before, 'rejected input preserves pixels, metadata and history');
}

export async function prepareCancellationHistory(page) {
  await page.locator('[data-tool="brush"]').click();
  await page.locator('#size').fill('4');
  await page.locator('#brushFeather').fill('0');
  await drag(page, { x: 5, y: 16 }, { x: 32, y: 16 });
  const before = await readAdmissionPixels(page);
  await drag(page, { x: 5, y: 24 }, { x: 32, y: 24 });
  const later = await readAdmissionPixels(page);
  assert.notDeepEqual(later, before);
  await page.locator('#undo').click();
  assert.deepEqual(await readAdmissionPixels(page), before);
  assert.equal(await page.locator('#redo').isEnabled(), true);
  return { before, later };
}
