import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function saveRealUpscalePng(page, width, height, directory, name) {
  const start = performance.now();
  const saving = page.waitForEvent('download');
  await page.locator('#upscaleSave').click();
  const download = await saving;
  assert.equal(download.suggestedFilename(), 'paint-upscaled-' + width + 'x' + height + '.png');
  const path = await download.path();
  assert.ok(path, 'The PNG download completed');
  const png = await readFile(path);
  const saveMs = performance.now() - start;
  await writeFile(join(directory, name + '-neural.png'), png);
  return { exported: 'data:image/png;base64,' + png.toString('base64'), saveMs };
}
