import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { measureStroke, openRetouchRaster, readRaster } from './paint-browser-retouch-raster.mjs';

// One flat band per tone. The kernel gives each band full weight in one range and none in the others.
const bands = { shadows: [45, 45, 45, 255], midtones: [155, 155, 155, 255], highlights: [240, 240, 240, 255] };
const names = Object.keys(bands);
const size = { width: 90, height: 40 };

async function verifyTones(page, tool) {
  const before = await readRaster(page);
  const range = page.locator('#retouchTone');
  await page.locator(`.tools[data-paint-react] [data-tool="${tool}"]`).click();
  for (const tone of ['all', ...names]) {
    await range.selectOption(tone);
    const settings = { size: 20, strength: 50, feather: 50 };
    const after = await measureStroke(page, settings, { x: 4, y: 20 }, { x: 86, y: 20 });
    names.forEach((name, band) => {
      const changed = after.at(band * 30 + 15, 20)[0] !== before.at(band * 30 + 15, 20)[0];
      assert.equal(changed, tone === 'all' || tone === name, `${tool} with ${tone} on ${name}`);
    });
  }
  await range.selectOption('all');
}

async function verifyGermanLabels(browser, url) {
  const page = await browser.newPage({ locale: 'de-DE', viewport: { width: 390, height: 844 } });
  try {
    await page.goto(url);
    await page.locator('.tools[data-paint-react] [data-tool="dodge"]').click();
    const option = page.locator('#retouchToneOption');
    await option.waitFor({ state: 'visible' });
    assert.match(await option.innerText(), /^Bereich/);
    const labels = await page.locator('#retouchTone option').allInnerTexts();
    assert.deepEqual(labels, ['Alle Töne', 'Tiefen', 'Mitteltöne', 'Lichter']);
    const box = await page.locator('#retouchTone').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 390, 'The range control fits a phone');
  } finally {
    await page.close();
  }
}

// R05c: Range limits Dodge and Burn to one tone, and only those tools show it.
export async function verifyExposureRange(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    const color = (x) => bands[names[Math.floor(x / 30)]];
    await openRetouchRaster(page, { ...size, color, tool: 'smoothing' });
    assert.equal(await page.locator('#retouchToneOption').isVisible(), false, 'Smoothing has no range');
    for (const tool of ['dodge', 'burn']) await verifyTones(page, tool);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
  await verifyGermanLabels(browser, url);
}
