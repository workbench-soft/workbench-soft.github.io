import assert from 'node:assert/strict';
import { readArtwork } from './paint-browser-exact-fixture.mjs';
import { calculatedTools } from './paint-browser-exact-tools.mjs';
import { calculatedStrokes } from './paint-browser-exact-strokes.mjs';
import { calculatedShapes } from './paint-browser-exact-shapes.mjs';
import { assertShape } from './paint-browser-exact-edges.mjs';
import { assertCalculated, inputRounding, knownPixels, openKnownLayers } from './paint-browser-exact-expected.mjs';
import { verifyRepeatedTransforms } from './paint-browser-exact-transforms.mjs';
import { blendModes, blendPixel } from './paint-browser-exact-formulas.mjs';

// Levels out of 255, the same in each engine. Two stored inputs, the product and the result each round once.
const blendLimit = 3.5;
// A hard edge follows its geometry. A browser approximates the Gaussian of a soft edge by up to 3 levels on
// each axis, and both axes meet in a corner.
const toolLimit = { hard: 3, soft: 7 };
// The browser smooths the edge of a shape its own way. A pixel on the edge may be off by a quarter of what the
// shape changes there, and the whole edge by 5%. A shape 1 px off is wrong by half a pixel or more.
const shapeLimit = { flat: toolLimit.hard, peak: 0.25, mean: 0.05 };
// Canvas stores premultiplied color. Chromium and WebKit round it, and Firefox can be a full level off.
const storedInput = { chromium: 0.5, firefox: 1, webkit: 0.5 };

async function editorPage(browser, url, errors) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
  return page;
}

async function verifyBlends(page, opaque, level) {
  const [backdrop, source] = [knownPixels(0, opaque), knownPixels(3, opaque)];
  await openKnownLayers(page, [backdrop, source]);
  for (const percent of [100, 60]) {
    await page.locator('#layerOpacity').fill(String(percent));
    await page.locator('#layerOpacity').blur();
    for (const mode of blendModes) {
      await page.locator('#layerBlend').selectOption(mode);
      const label = `${mode} at ${percent}% on ${opaque ? 'opaque' : 'translucent'} layers`;
      const expected = (i) => blendPixel(backdrop[i], source[i], mode, percent / 100);
      const slack = (i) => inputRounding(backdrop[i], source[i], mode, percent / 100, level);
      assertCalculated(await readArtwork(page), expected, label, blendLimit, slack);
    }
  }
}

async function verifyTools(page) {
  const layer = knownPixels(1, false);
  await openKnownLayers(page, [layer]);
  for (const { name, edge, run, expected, wrong = {} } of [...calculatedTools, ...calculatedStrokes]) {
    await run(page);
    const artwork = await readArtwork(page);
    assertCalculated(artwork, (i) => expected(layer[i], i, layer), name, toolLimit[edge]);
    for (const [label, other] of Object.entries(wrong)) {
      const error = assertCalculated(artwork, (i) => other(layer[i], i, layer), name, Infinity);
      assert.ok(error > toolLimit[edge], `${name} with ${label} must fail: ${error.toFixed(1)} levels`);
    }
    await page.locator('#undo').click();
    if (await page.locator('#deselect').isEnabled()) await page.locator('#deselect').click();
  }
}

async function verifyShapes(page) {
  const layer = knownPixels(1, false);
  await openKnownLayers(page, [layer]);
  for (const shape of calculatedShapes) {
    await shape.run(page);
    const { flat, peak, mean } = assertShape(await readArtwork(page), layer, shape, shapeLimit);
    const edge = [peak, mean].map((share) => (share * 100).toFixed(1) + '%');
    console.log(
      `Exact pixels: ${shape.name} is ${flat.toFixed(1)} levels off, its edge ${edge.join(' at most, mean ')}`,
    );
    await page.locator('#undo').click();
  }
}

/** Painted pixels against the compositing formulas and the tool geometry, not against another browser draw. */
export async function verifyCalculatedPixels(browser, url) {
  const errors = [];
  const level = storedInput[browser.browserType().name()];
  const blends = [true, false].map((opaque) => (page) => verifyBlends(page, opaque, level));
  for (const verify of [...blends, verifyTools, verifyShapes, verifyRepeatedTransforms]) {
    const page = await editorPage(browser, url, errors);
    try {
      await verify(page);
    } finally {
      await page.close();
    }
  }
  assert.deepEqual(errors, []);
  const tools = calculatedTools.length + calculatedStrokes.length + calculatedShapes.length;
  console.log(`Exact pixels: ${blendModes.length} blend modes and ${tools} tool results match the formulas`);
  console.log('Exact pixels: repeated transforms keep and reuse the original raster');
}
