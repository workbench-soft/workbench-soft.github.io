import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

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

async function checkPixels(page, png, rows) {
  const samples = await page.evaluate(
    async ({ data, rows }) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + data;
      await image.decode();
      const sample = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
      const context = sample.getContext('2d');
      const pixel = (x, y) => {
        context.clearRect(0, 0, 1, 1);
        context.drawImage(image, x, y, 1, 1, 0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data];
      };
      return {
        width: image.naturalWidth,
        height: image.naturalHeight,
        rows: rows.map((y) => [pixel(1500, y), pixel(1200, y)]),
      };
    },
    { data: png.toString('base64'), rows },
  );
  assert.equal(samples.width, 4000);
  assert.equal(samples.height, 2000);
  assert.deepEqual(
    samples.rows,
    rows.map(() => [
      [0, 0, 0, 255],
      [255, 255, 255, 255],
    ]),
  );
}

export async function verifySoakExports(page, rows, sampleMemory) {
  const before = await snapshot(page);
  const baselineMemory = await sampleMemory();
  let downloads = 0;
  const count = () => downloads++;
  page.on('download', count);
  const attempts = [];
  try {
    await openExport(page);
    await page.locator('#exportWidth').fill('4001');
    await page.locator('#exportHeight').fill('2000');
    await page.locator('#exportConfirm').click();
    await page.getByRole('alert').filter({ hasText: 'Choose up to 8 megapixels' }).waitFor();
    assert.equal(downloads, 0, 'Oversized request cannot download');
    for (let i = 0; i < 3; i++) {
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
      await checkPixels(page, png, rows);
      const memory = await sampleMemory();
      attempts.push({ durationMs, bytes: png.length, memory });
      console.log(JSON.stringify({ exportAttempt: i + 1, ...attempts.at(-1) }));
      assert.equal(downloads, i + 1);
    }
    assert.deepEqual(await snapshot(page), before, 'Repeated exports preserve source pixels, layers and history');
    return { bytes: attempts[0].bytes, width: 4000, height: 2000, baselineMemory, attempts };
  } finally {
    page.off('download', count);
  }
}
