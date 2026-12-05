import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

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
