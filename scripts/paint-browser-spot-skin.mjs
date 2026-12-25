import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import { openPortrait, output, runPortraits, sharp } from './paint-browser-portrait-run.mjs';
import { chooseRetouchTool, measureStroke, readRaster } from './paint-browser-retouch-raster.mjs';
import { markStrength, measureSkin } from './paint-browser-spot-skin-metrics.mjs';

// Pores only show at native size, so this check cuts the face out of the full NASA portrait.
const face = { left: 2800, top: 560, width: 1600, height: 2200 };
const places = {
  forehead: { x: 935, y: 928 },
  'dark forehead': { x: 560, y: 900 },
  nose: { x: 850, y: 1350 },
  'left cheek': { x: 430, y: 1450 },
  'right cheek': { x: 1230, y: 1480 },
  chin: { x: 850, y: 1930 },
  'beside nose': { x: 1010, y: 1355 },
};
const sizes = [16, 60];
// Healed skin measured 0.66 to 1.56 of the ring, and the flat fill of the old kernel 0.34 or less.
const texture = { least: 0.5, most: 1.8 };
const underEye = { x: 1130, y: 1240 };

const savedCrop = ({ width, data }, { x, y }, name) =>
  sharp(data, { raw: { width, height: data.length / 4 / width, channels: 4 } })
    .extract({ left: x - 90, top: y - 90, width: 180, height: 180 })
    .resize(360, 360)
    .png()
    .toFile(join(output, `skin-${name.replaceAll(' ', '-')}.png`));

async function verifySkin(browser, url) {
  const source = sharp(await loadPhotographyAsset('jemison.jpg', process.env.PAINT_SPOT_ASSETS));
  const buffer = await source.extract(face).toColourspace('srgb').png().toBuffer();
  const { page, errors } = await openPortrait(browser, url, 'skin', face, buffer);
  try {
    await chooseRetouchTool(page, 'spotHealing');
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
    const before = await readRaster(page);
    const heal = (point, size) => measureStroke(page, { size, strength: 100, feather: 50 }, point);
    const results = [];
    const failed = [];
    const marked = {};
    for (const [name, point] of Object.entries(places)) {
      for (const size of sizes) {
        const after = await heal(point, size);
        const result = { name, size, ...measureSkin(before, after, point, size) };
        results.push(result);
        if (result.texture < texture.least || result.texture > texture.most) failed.push(result);
        if (size !== 60) continue;
        marked[name] = markStrength(after, point, 16);
        await savedCrop(after, point, name);
      }
    }
    assert.deepEqual(failed, [], 'The healed skin keeps the fine texture of the skin around it');

    // The forehead has a real brown ring of 24 px. The skin under the eye has none, and must not get one.
    const mark = { before: markStrength(before, places.forehead, 16), after: marked.forehead };
    assert.ok(mark.after < mark.before / 2, 'The mark is gone ' + JSON.stringify(mark));
    const healed = await heal(underEye, 60);
    await savedCrop(healed, underEye, 'under eye');
    const eye = { before: markStrength(before, underEye, 16), after: markStrength(healed, underEye, 16) };
    assert.ok(eye.after < eye.before * 1.25, 'No eye or lash detail is copied ' + JSON.stringify(eye));
    assert.deepEqual(errors, []);
    return { mark, eye, results };
  } finally {
    await page.close();
  }
}

await runPortraits([{}], verifySkin, 'skin-metrics.json');
