import assert from 'node:assert/strict';
import { assertExactPixels, pixelDifference, readArtwork } from './paint-browser-exact-fixture.mjs';
import { knownPixels, openKnownLayers, size } from './paint-browser-exact-expected.mjs';
import { drawnOnce, moved, resized, turned } from './paint-browser-exact-matrix.mjs';

// An opaque block of noise in the middle. Sampling noise twice blurs it, so a lost original stands out.
const block = { x: 40, y: 35, w: 40, h: 30 };
const inside = (i) => {
  const [x, y] = [i % size.width, Math.floor(i / size.width)];
  return x >= block.x && x < block.x + block.w && y >= block.y && y < block.y + block.h;
};
const source = knownPixels(3, true).map((pixel, i) => (inside(i) ? pixel : [0, 0, 0, 0]));

async function press(page, keys) {
  await page.locator('#stage').focus();
  for (const [key, times] of keys) for (let i = 0; i < times; i++) await page.keyboard.press(key);
  return readArtwork(page);
}

async function undoAll(page, original) {
  while (await page.locator('#undo').isEnabled()) await page.locator('#undo').click();
  assertExactPixels(await readArtwork(page), original, 'Undo returns to the original');
}

/** Repeated moves, turns and resizes always draw from the raster the layer started with. */
export async function verifyRepeatedTransforms(page) {
  await openKnownLayers(page, [source]);
  await page.locator('[data-tool="transform"]').click();
  const original = await readArtwork(page);

  const single = await press(page, [['Shift+ArrowRight', 1]]);
  await undoAll(page, original);
  const small = await press(page, [['ArrowRight', 10]]);
  assertExactPixels(small, single, '10 moves of 1 px equal one move of 10 px');
  await undoAll(page, original);

  const there = [
    ['Shift+ArrowLeft', 6],
    ['Shift+ArrowUp', 5],
  ];
  const back = [
    ['Shift+ArrowRight', 6],
    ['Shift+ArrowDown', 5],
  ];
  assert.ok(pixelDifference(await press(page, there), original).count > 0);
  assertExactPixels(await press(page, back), original, 'A block moved past the edge comes back whole');
  await undoAll(page, original);

  await press(page, [
    ['Control+Shift+ArrowLeft', 3],
    ['Control+Shift+ArrowUp', 2],
  ]);
  const regrown = await press(page, [
    ['Control+ArrowRight', 10],
    ['Control+Shift+ArrowRight', 2],
    ['Control+Shift+ArrowDown', 2],
  ]);
  assertExactPixels(regrown, original, 'A block shrunk to 10 x 10 px and grown back keeps each pixel');
  await undoAll(page, original);

  await page.evaluate(() => {
    const trace = [];
    window.paintTransformTrace = trace;
    document.addEventListener(
      'keydown',
      ({ key, code, shiftKey, ctrlKey, metaKey }) => {
        trace.push({ key, code, shiftKey, ctrlKey, metaKey });
      },
      true,
    );
    const transform = CanvasRenderingContext2D.prototype.transform;
    CanvasRenderingContext2D.prototype.transform = function (...matrix) {
      trace.push({ matrix });
      return transform.apply(this, matrix);
    };
  });
  const steps = [];
  const commands = [
    [']', turned(1)],
    [']', turned(1)],
    [']', turned(1)],
    ['Shift+ArrowRight', moved(10, 0)],
    ['[', turned(-1)],
    ['Control+Shift+ArrowRight', resized(10, 0)],
    [']', turned(1)],
  ];
  for (const [key, step] of commands) {
    const actual = await press(page, [[key, 1]]);
    steps.push(step);
    const expected = await drawnOnce(page, source, block, steps);
    try {
      assertExactPixels(actual, expected, `Transform ${steps.length} (${key}) draws the original once`);
    } catch (error) {
      const trace = await page.evaluate(() => window.paintTransformTrace);
      console.error('Paint transform inputs and canvas matrices:', JSON.stringify(trace));
      throw error;
    }
  }
}
