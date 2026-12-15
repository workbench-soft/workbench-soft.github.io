import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { checkExportPixels } from './paint-browser-soak-export-pixels.mjs';
import { downloadMaximumPng, maximumExportSize } from './paint-browser-soak-export-maximum.mjs';

async function snapshot(page) {
  return page.evaluate(() => {
    const image = document.getElementById('image');
    return {
      png: image.toDataURL(),
      layers: document.getElementById('layerList').textContent,
      undo: document.getElementById('undo').disabled,
      redo: document.getElementById('redo').disabled,
    };
  });
}

async function openExport(page) {
  await page.locator('#save[data-paint-react]').click();
  await page.locator('#exportDialog[data-paint-modal]').waitFor();
  await page.locator('#exportFormat').selectOption('image/png');
  await page.locator('#exportLock').uncheck();
}

export async function verifySoakExports(page, rows, sampleMemory) {
  const before = await snapshot(page);
  const baselineMemory = await sampleMemory();
  console.log(JSON.stringify({ exportBaseline: baselineMemory }));
  let downloads = 0;
  const count = () => downloads++;
  page.on('download', count);
  const attempts = [];
  const pngs = [];
  const repetitions = 12;
  try {
    await openExport(page);
    await page.locator('#exportWidth').fill('10001');
    await page.locator('#exportHeight').fill('5000');
    await page.locator('#exportConfirm').click();
    await page.getByRole('alert').filter({ hasText: 'Choose up to 50 megapixels' }).waitFor();
    assert.equal(downloads, 0, 'Oversized request cannot download');
    for (let i = 0; i < repetitions; i++) {
      if (i) await openExport(page);
      await page.locator('#exportName').fill('endurance-' + i);
      await page.locator('#exportWidth').fill('4000');
      await page.locator('#exportHeight').fill('2000');
      const start = performance.now();
      const download = page.waitForEvent('download');
      await page.locator('#exportConfirm').click();
      const saved = await download;
      assert.equal(saved.suggestedFilename(), 'endurance-' + i + '.png');
      const png = await readFile(await saved.path());
      const durationMs = performance.now() - start;
      await page.locator('#exportDialog').waitFor({ state: 'hidden' });
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
      assert.equal(png.readUInt32BE(16), 4000);
      assert.equal(png.readUInt32BE(20), 2000);
      // Retain only compressed output in Node; decode after all editor memory samples.
      pngs.push(png);
      const memory = await sampleMemory();
      attempts.push({ durationMs, bytes: png.length, memory });
      console.log(JSON.stringify({ exportAttempt: i + 1, ...attempts.at(-1) }));
      assert.equal(downloads, i + 1);
    }
    // The production download helper revokes its object URL after 1,000 ms.
    await page.waitForTimeout(2000);
    const settledMemory = await sampleMemory();
    console.log(JSON.stringify({ exportSettled: settledMemory }));
    assert.equal(downloads, repetitions);
    const maximum = await downloadMaximumPng(page, openExport, sampleMemory);
    assert.equal(downloads, repetitions + 1, 'Exactly one maximum-size PNG download');
    for (const png of pngs) await checkExportPixels(page, png, rows);
    await checkExportPixels(page, maximum.png, rows, maximumExportSize);
    assert.deepEqual(await snapshot(page), before, 'Repeated exports preserve source pixels, layers and history');
    return {
      bytes: attempts[0].bytes,
      width: 4000,
      height: 2000,
      baselineMemory,
      attempts,
      settledMemory,
      maximum: maximum.measurement,
    };
  } finally {
    page.off('download', count);
  }
}
