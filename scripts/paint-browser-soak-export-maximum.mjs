import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

export const maximumExportSize = { width: 10000, height: 5000 };

export async function downloadMaximumPng(page, openExport, sampleMemory) {
  const { width, height } = maximumExportSize;
  await openExport(page);
  await page.locator('#exportName').fill('endurance-maximum');
  await page.locator('#exportWidth').fill(String(width));
  await page.locator('#exportHeight').fill(String(height));
  const beforeMemory = await sampleMemory();
  const start = performance.now();
  const downloading = page.waitForEvent('download');
  await page.locator('#exportConfirm').click();
  const download = await downloading;
  const png = await readFile(await download.path());
  const durationMs = performance.now() - start;
  await page.locator('#exportDialog').waitFor({ state: 'hidden' });
  assert.equal(download.suggestedFilename(), 'endurance-maximum.png');
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), width);
  assert.equal(png.readUInt32BE(20), height);
  // Sample before independently decoding the 50 MP bitmap in the browser.
  const afterMemory = await sampleMemory();
  const measurement = { width, height, durationMs, bytes: png.length, beforeMemory, afterMemory };
  console.log(JSON.stringify({ maximumPngExport: measurement }));
  return { png, measurement };
}
