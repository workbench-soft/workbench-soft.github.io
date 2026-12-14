import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { waitRoomPixels } from './paint-browser-authenticated-ui.mjs';

export async function readDownload(page, trigger) {
  const downloading = page.waitForEvent('download');
  await trigger.click();
  const download = await downloading;
  return readFile(await download.path());
}

async function pngDigest(page, png) {
  return page.evaluate(async (source) => {
    const bitmap = await createImageBitmap(await (await fetch(source)).blob());
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const bytes = new Uint8Array(
      await crypto.subtle.digest('SHA-256', context.getImageData(0, 0, canvas.width, canvas.height).data),
    );
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }, png);
}

export async function prepareRejectedResize(page) {
  await page.locator('#upscale').click();
  const dialog = page.locator('#upscaleDialog');
  await dialog.locator('#upscaleModel').selectOption('general');
  await dialog.locator('#upscaleFactor').selectOption('2');
  await dialog.locator('#upscaleStart').click();
  await dialog.locator('#upscaleUse').waitFor();
  const png = await readDownload(page, dialog.locator('#upscaleSave'));
  const pixels = await pngDigest(page, 'data:image/png;base64,' + png.toString('base64'));
  page.once('dialog', (confirmation) => confirmation.accept());
  await dialog.locator('#upscaleUse').click();
  await dialog.getByText('Shared replacement was not confirmed.', { exact: false }).waitFor();
  await page.waitForFunction(() => {
    const status = window.paintAuthorized.status();
    return status?.connection === 'offline' && status.pendingOperations === 1 && !status.durable;
  });
  return pixels;
}

export async function savedProjects(page) {
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const dialog = page.getByRole('dialog', { name: 'Saved shared projects' });
  await dialog.getByRole('heading', { name: 'Authenticated browser artwork' }).waitFor();
  return dialog;
}

async function exportCopy(page, dialog, action, confirmLeave) {
  await dialog.getByRole('button', { name: action, exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  const details = page.locator('.shared-project');
  if (!(await details.evaluate((element) => element.open))) await details.locator('summary').click();
  const panel = details.getByRole('region', { name: 'Shared project' });
  assert.equal(await page.evaluate(() => window.paintAuthorized.status().role), 'viewer');
  assert.equal(await page.locator('#undo').isDisabled(), true);
  const rendered = await page.locator('#image').evaluate(({ width, height }) => [width, height]);
  const project = JSON.parse(await readDownload(page, panel.getByRole('button', { name: 'Export project copy' })));
  return {
    rendered,
    project,
    async leave() {
      await panel.getByRole('button', { name: 'Leave shared project' }).click();
      if (confirmLeave) await panel.getByRole('button', { name: 'Leave anyway' }).click();
      await page.getByRole('button', { name: 'Saved shared projects' }).waitFor();
    },
  };
}

export async function verifyRejectedResizeCopies(page, dialog, original, originalPixels, candidatePixels) {
  const copy = await exportCopy(page, dialog, 'Open original copy for export', true);
  await waitRoomPixels(page, originalPixels);
  assert.deepEqual(copy.rendered, [original.width, original.height]);
  assert.equal(copy.project.layers.length, original.layers.length);
  for (let i = 0; i < original.layers.length; i++) {
    const actual = copy.project.layers[i];
    const expected = original.layers[i];
    assert.equal(actual.layerKey, expected.layerKey);
    assert.deepEqual(actual.colorCorrection, expected.colorCorrection);
    assert.equal(await pngDigest(page, actual.png), await pngDigest(page, expected.png));
  }
  assert.deepEqual(copy.project.compositionCorrection, original.compositionCorrection);
  await copy.leave();

  const candidate = await exportCopy(page, await savedProjects(page), 'Open replacement draft for export', false);
  await waitRoomPixels(page, candidatePixels);
  assert.deepEqual(candidate.rendered, [original.width * 2, original.height * 2]);
  assert.equal(candidate.project.layers.length, 1);
  assert.equal(candidate.project.layers[0].colorCorrection ?? null, null);
  assert.equal(candidate.project.compositionCorrection ?? null, null);
  assert.equal(await pngDigest(page, candidate.project.layers[0].png), candidatePixels);
  await candidate.leave();
}
