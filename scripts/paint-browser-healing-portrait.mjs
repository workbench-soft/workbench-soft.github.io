import assert from 'node:assert/strict';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import { creaseDepth, strokeStats, writePortraitCrop } from './paint-browser-healing-portrait-metrics.mjs';
import { drag } from './paint-browser-move.mjs';
import { openPortrait, output, runPortraits, sharp } from './paint-browser-portrait-run.mjs';
import { chooseRetouchTool, measureStroke, readRaster } from './paint-browser-retouch-raster.mjs';
import { prepareSpotPortrait } from './paint-browser-spot-portrait-metrics.mjs';

const line = (x1, y1, x2, y2) => ({ from: { x: x1, y: y1 }, to: { x: x2, y: y2 } });
const size = 12;
// Each crease is a natural smile line. The donor is smooth skin of the same face.
const cases = [
  {
    source: 'astronaut.png',
    name: 'collins',
    crease: line(206, 124, 198, 133),
    cheek: line(186, 124, 194, 128),
    donor: { x: 196, y: 112 },
  },
  {
    source: 'jemison.jpg',
    name: 'jemison',
    crease: line(254, 134, 258, 140),
    cheek: line(214, 124, 222, 128),
    donor: { x: 218, y: 124 },
  },
];
const strokes = [
  { name: 'healing-low', tool: 'healing', on: 'crease', strength: 20 },
  { name: 'healing-full', tool: 'healing', on: 'crease', strength: 100 },
  { name: 'smoothing', tool: 'smoothing', on: 'cheek', strength: 100 },
  { name: 'dodge', tool: 'dodge', on: 'cheek', strength: 15 },
  { name: 'burn', tool: 'burn', on: 'cheek', strength: 15 },
];

function assertPortrait(name, r) {
  const kept = (stroke) => r[stroke].creaseKept;
  const limits = {
    'low strength reduces the crease': kept('healing-low') < 0.8,
    'low strength does not erase the crease': kept('healing-low') > 0.35,
    'full strength removes the crease': Math.abs(kept('healing-full')) < 0.25,
    'Smoothing softens the skin texture': r.smoothing.textureKept < 0.8,
    'Smoothing keeps the skin tone': Math.abs(r.smoothing.toneChange) < 1.5,
    'Dodge lightens the skin': r.dodge.toneChange > 3,
    'Burn darkens the skin': r.burn.toneChange < -3,
  };
  for (const [rule, passed] of Object.entries(limits)) assert.ok(passed, `${name}: ${rule} ${JSON.stringify(r)}`);
}

async function verifyPortrait(browser, url, entry) {
  const { source, name, crease, donor } = entry;
  const asset = await loadPhotographyAsset(source, process.env.PAINT_SPOT_ASSETS);
  const fixture = await prepareSpotPortrait(sharp, asset, donor);
  const { page, errors } = await openPortrait(browser, url, name, fixture, fixture.clean);
  try {
    const before = await readRaster(page);
    assert.ok(before.data.equals(fixture.reference), 'The editor opens the exact portrait pixels');
    await writePortraitCrop(sharp, output, `${name}-original`, before, crease);
    await chooseRetouchTool(page, 'healing');
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
    await page.locator('#sample').click();
    await drag(page, donor, donor);
    const depth = creaseDepth(before, crease, size / 2);
    const results = {};
    for (const { name: label, tool, on, strength } of strokes) {
      const { from, to } = entry[on];
      await chooseRetouchTool(page, tool);
      const after = await measureStroke(page, { size, strength, feather: 50 }, from, to);
      const creaseKept = creaseDepth(after, crease, size / 2) / depth;
      results[label] = { creaseKept, ...strokeStats(before, after, entry[on], size) };
      await writePortraitCrop(sharp, output, `${name}-${label}`, after, crease);
    }
    assertPortrait(name, results);
    assert.deepEqual(errors, []);
    return { name, source, creaseDepth: depth, ...results };
  } finally {
    await page.close();
  }
}

await runPortraits(cases, verifyPortrait, 'healing-metrics.json');
