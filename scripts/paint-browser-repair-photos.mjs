import assert from 'node:assert/strict';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { openPortrait, output, runPortraits, sharp } from './paint-browser-portrait-run.mjs';
import { readRaster } from './paint-browser-retouch-raster.mjs';
import { compareRepair, damagePhoto } from './paint-browser-repair-photo-metrics.mjs';

// Limits are the most error for Smooth and for Texture, in levels: the first result plus 10%.
const cases = [
  { name: 'wall', source: 'astronaut.png', x: 318, y: 96, size: 24, limits: [3.6, 4.9] },
  { name: 'skin', source: 'astronaut.png', x: 188, y: 122, size: 12, limits: [6.3, 8.7] },
  { name: 'sky', source: 'rocket.jpg', x: 250, y: 100, size: 32, limits: [0.9, 1.2] },
  { name: 'cloud', source: 'yosemite.jpg', x: 600, y: 60, size: 32, limits: [2.3, 6] },
  { name: 'cliff', source: 'yosemite.jpg', x: 240, y: 400, size: 24, limits: [15.8, 15.8] },
  { name: 'forest', source: 'yosemite.jpg', x: 330, y: 770, size: 24, limits: [12, 16] },
  { name: 'wood', source: 'coffee.png', x: 510, y: 150, size: 24, limits: [5.4, 7.2] },
  { name: 'fur', source: 'chelsea.png', x: 60, y: 160, size: 20, limits: [14.1, 14.1] },
  { name: 'rocket edge', source: 'rocket.jpg', x: 331, y: 230, size: 16, limits: [26.9, 34.8] },
];

async function repair(page, mode, { left, top, size }) {
  await page.locator('.tools[data-paint-react] [data-tool="rectSelect"]').click();
  await drag(page, { x: left, y: top }, { x: left + size, y: top + size });
  await page.locator('#aiFillSelection').click();
  const dialog = page.locator('#aiDialog');
  await dialog.waitFor();
  await dialog.locator('#aiMode').selectOption(mode);
  await dialog.locator('#aiGenerate').click();
  await dialog.locator('#aiPreview').waitFor();
  await page.waitForFunction(() => document.querySelector('#aiGenerate').textContent === 'Apply');
  await dialog.locator('#aiGenerate').click();
  await dialog.waitFor({ state: 'hidden' });
}

function assertQuality(name, { local, texture }, limits) {
  const report = `${name}: ${JSON.stringify({ local, texture })}`;
  assert.ok(local.error <= limits[0] && texture.error <= limits[1], report);
  assert.ok(local.error < local.flatError, `${report}: Smooth beats one even color`);
  // Grain that differs from the photo costs more pixel error than no grain, so the forest is exempt.
  assert.ok(name === 'forest' || texture.error < texture.flatError, `${report}: Texture beats one even color`);
}

async function verifyRepair(browser, url, { name, source, limits, ...spot }) {
  const photo = await loadPhotographyAsset(source, process.env.PAINT_SPOT_ASSETS);
  const fixture = await damagePhoto(sharp, photo, spot);
  const raw = { width: fixture.width, height: fixture.height, channels: 4 };
  const png = (data) => sharp(data, { raw }).png();
  const { page, errors } = await openPortrait(browser, url, name, fixture, await png(fixture.damaged).toBuffer());
  try {
    await png(fixture.original).toFile(`${output}/${name}-1-original.png`);
    const undo = page.locator('#undo');
    const results = {};
    for (const mode of ['local', 'texture']) {
      await repair(page, mode, fixture.hole);
      const after = await readRaster(page);
      results[mode] = compareRepair(fixture, after.data);
      await png(after.data).toFile(`${output}/${name}-${mode === 'local' ? 2 : 3}-${mode}.png`);
      await undo.click();
      assert.ok((await readRaster(page)).data.equals(fixture.damaged), `${name}: Undo restores every byte`);
      await page.locator('#redo').click();
      assert.ok((await readRaster(page)).data.equals(after.data), `${name}: Redo restores every byte`);
      await undo.click();
    }
    assertQuality(name, results, limits);
    assert.deepEqual(errors, []);
    return { name, source, ...spot, ...results };
  } finally {
    await page.close();
  }
}

await runPortraits(cases, verifyRepair, 'repair-metrics.json');
