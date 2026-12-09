import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Synthetic 4×2 RGBA PNG with a Little CMS 2.19 RGB ICC profile.
// D65 white, Display P3 primaries, gamma 2.2. No third-party image data.
const tagged =
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAABZ2lDQ1BJQ0MgUHJvZmlsZQAAeJyt0bFLw0AUBvAvqVK1rSJ0cIxQxaFd7KCDgrZDQURqcVBxsLmmbSBNw+WidtbRQfAvUJyljsWhDg7ugi6iuzgIgouU865R0sFufpC8Hy+X8HgB1F2L1Fx1CajZjBZyGW1za1sLvyKKYXElkCgS11nO51fRN58PUGS9T8lv9T/3ZyIlwyWAMiR8RBzKhI+FJ/eZI90UjpNqsSR8K5ykYkDhd9nXu1YHpCu+J6TpRiErnBQerfRY7zGp0prwgnDCn6GbmNyB7pkWS5n275AxFJBDBhp0eDBhgSElqo3/CzMOmKxrdY3UnQY1K1WW1DzX0MrUMKyGfCb/jX862LlbTs92W0o0Aww+c/4xBYRPgc4J519nnHfOgdATcGMH7x++AIttzvl10JuZB8YjwF0r6K20gas5YKRFPLr3M6qipgF/fyIhebuMA+tvQPYRaF4A02VgbOcbl0ll4duBnMoAAAAlSURBVHicY5yWEvB/ly4XA/9JN4aJl6czMDEwMDRCMQMDAwMjALAgB1qXThpTAAAAAElFTkSuQmCC';
const untagged =
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAJUlEQVR4nGOclhLwf5cuFwP/STeGiZenMzAxMDA0QjEDAwMDIwCwIAdal04aUwAAAABJRU5ErkJggg==';

// The opaque reference row was transformed by Little CMS to sRGB using
// relative colorimetric intent. Alpha is compared independently for all pixels.
const encoded = [150, 100, 80, 255, 80, 145, 90, 255, 95, 90, 160, 255, 240, 45, 55, 255];
const reference = [160, 97, 75, 255, 49, 148, 83, 255, 96, 89, 166, 255, 255, 0, 37, 255];
const alpha = [255, 255, 255, 255, 128, 128, 255, 0];

export function assertProfileAlpha(pixels) {
  assert.deepEqual(
    pixels.filter((_, index) => index % 4 === 3),
    alpha,
  );
}

export function assertTaggedSource(layer) {
  assert.equal(layer.retainedSourcePng, true);
  assert.equal(layer.png, 'data:image/png;base64,' + tagged);
}

export function assertRetainedProfile(layer) {
  assertTaggedSource(layer);
  assert.equal(layer.colorCorrection.recipe.values.exposure, 0.5);
}

export function taggedLayerFile() {
  return { name: 'icc-layer.png', mimeType: 'image/png', buffer: Buffer.from(tagged, 'base64') };
}

export async function openPaint(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
}

export async function openProfileProject(page, name, buffer) {
  await page.locator('#projectFile').setInputFiles({ name, mimeType: 'application/json', buffer });
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
}

export async function saveProfileProject(page) {
  const download = page.waitForEvent('download');
  await page.locator('#projectSave').click();
  return readFile(await (await download).path());
}

export async function reloadRecoveredProfile(page, name = 'icc-rgb.png') {
  await page.waitForFunction(
    (expected) => document.querySelector('#recoveryStatus')?.textContent.startsWith('Saved locally: ' + expected + '.'),
    name,
  );
  await page.reload();
  await page.waitForFunction(
    () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
  );
}

export async function openProfileFixture(page, taggedProfile, pixels) {
  await page.locator('#file').setInputFiles({
    name: taggedProfile ? 'icc-rgb.png' : 'untagged-rgb.png',
    mimeType: 'image/png',
    buffer: Buffer.from(taggedProfile ? tagged : untagged, 'base64'),
  });
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'Image opened locally.');
  const actual = await pixels();
  assert.equal(actual.length, 32, 'native 4×2 import');
  assertProfileAlpha(actual);
  if (!taggedProfile) assert.deepEqual(actual.slice(0, 16), encoded, 'untagged RGB uses sRGB');
  else
    reference.forEach((value, index) => {
      assert.ok(Math.abs(actual[index] - value) <= 1, `ICC reference byte ${index}: ${actual[index]} versus ${value}`);
    });
  return actual;
}
