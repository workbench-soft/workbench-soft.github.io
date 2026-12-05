import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

export async function verifyCachedExport(page, expected) {
  await page.locator('.shared-project > summary').click();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export project copy' }).click();
  const download = await downloaded;
  const project = JSON.parse(await readFile(await download.path(), 'utf8'));
  assert.equal(project.format, 'workbench-paint');
  assert.equal(project.layers.length, 1);
  const exported = await page.evaluate(async (png) => {
    const bitmap = await createImageBitmap(await (await fetch(png)).blob());
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const hash = new Uint8Array(
      await crypto.subtle.digest('SHA-256', context.getImageData(0, 0, canvas.width, canvas.height).data),
    );
    return Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }, project.layers[0].png);
  assert.equal(exported, expected, 'Cached export retains every rejected local pixel');
}
