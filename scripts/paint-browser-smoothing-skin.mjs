import assert from 'node:assert/strict';
import { join } from 'node:path';
import { openPortrait, output, runPortraits, sharp } from './paint-browser-portrait-run.mjs';
import { chooseRetouchTool, measureStroke, readRaster } from './paint-browser-retouch-raster.mjs';
import { face, loadFace, measureEvenness } from './paint-browser-spot-skin-metrics.mjs';

// One stroke at the first strength of 50%. The area is the middle half of the brush.
const cases = [
  { name: 'left cheek', from: { x: 430, y: 1430 }, to: { x: 590, y: 1430 }, size: 80 },
  { name: 'right cheek', from: { x: 1140, y: 1400 }, to: { x: 1270, y: 1400 }, size: 80 },
  { name: 'forehead', from: { x: 720, y: 830 }, to: { x: 900, y: 830 }, size: 120 },
];
// The old brush kept 72 to 74% of the pores and 96% or more of the blotches.
const limits = { pores: 0.85, blotches: 0.9 };

async function verifySmoothing(browser, url) {
  const { page, errors } = await openPortrait(browser, url, 'smoothing', face, await loadFace(sharp));
  try {
    await chooseRetouchTool(page, 'smoothing');
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
    const before = await readRaster(page);
    const results = [];
    for (const { name, from, to, size } of cases) {
      const after = await measureStroke(page, { size, strength: 50, feather: 50 }, from, to);
      const area = { left: from.x, top: from.y - size / 4, width: to.x - from.x, height: size / 2 };
      const [old, now] = [before, after].map((raster) => measureEvenness(raster, area));
      results.push({ name, size, pores: now.pores / old.pores, blotches: now.blotches / old.blotches });
      await sharp(after.data, { raw: { width: after.width, height: face.height, channels: 4 } })
        .extract({ left: from.x - 60, top: from.y - 120, width: 300, height: 240 })
        .png()
        .toFile(join(output, `smoothing-${name.replace(' ', '-')}.png`));
    }
    for (const result of results) {
      assert.ok(result.pores > limits.pores, 'The pores stay ' + JSON.stringify(results));
      assert.ok(result.blotches < limits.blotches, 'The blotches fade ' + JSON.stringify(results));
    }
    assert.deepEqual(errors, []);
    return { results };
  } finally {
    await page.close();
  }
}

await runPortraits([{}], verifySmoothing, 'smoothing-skin-metrics.json');
