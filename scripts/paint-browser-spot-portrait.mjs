import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-move.mjs';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import {
  compareSpotPortrait,
  prepareSpotPortrait,
  writeSpotPortraitCrops,
} from './paint-browser-spot-portrait-metrics.mjs';
import { openPortrait, output, runPortraits, sharp } from './paint-browser-portrait-run.mjs';

const cases = [
  { source: 'astronaut.png', name: 'collins', point: { x: 194, y: 126 } },
  { source: 'jemison.jpg', name: 'jemison', point: { x: 258, y: 134 } },
  { source: 'jemison.jpg', name: 'jemison-shadow', point: { x: 218, y: 133 }, stress: true },
];

async function verifyPortrait(browser, url, entry) {
  const { name, source, point } = entry;
  const fixture = await prepareSpotPortrait(
    sharp,
    await loadPhotographyAsset(source, process.env.PAINT_SPOT_ASSETS),
    point,
  );
  const { page, errors } = await openPortrait(browser, url, name, fixture, fixture.input);
  try {
    await page.locator('[data-tool="spotHealing"]').click();
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
    await page.locator('#size').fill('16');
    await page.locator('#feather').fill('50');
    await page.locator('#strength').fill('100');
    const before = await digest(page);
    await drag(page, point, point);
    const after = await digest(page);
    const png = Buffer.from(
      await page.locator('#image').evaluate((canvas) => canvas.toDataURL().split(',')[1]),
      'base64',
    );
    const result = compareSpotPortrait(fixture, await sharp(png).ensureAlpha().raw().toBuffer(), point);
    const errorLimit = entry.stress ? 0.4 : 1 / 3;
    assert.ok(
      result.afterMae <= result.beforeMae * errorLimit && result.surroundingMae <= 6,
      `${name}: ${JSON.stringify(result)}`,
    );
    await page.locator('#undo').click();
    assert.equal(await digest(page), before);
    await page.locator('#redo').click();
    assert.equal(await digest(page), after);
    assert.deepEqual(errors, []);
    await writeSpotPortraitCrops(sharp, output, name, point, fixture, png);
    return { name, source, point, remainingErrorLimit: errorLimit, ...result };
  } finally {
    await page.close();
  }
}

await runPortraits(cases, verifyPortrait);
