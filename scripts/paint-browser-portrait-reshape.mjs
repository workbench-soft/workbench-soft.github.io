import assert from 'node:assert/strict';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import { writePortraitCrop } from './paint-browser-healing-portrait-metrics.mjs';
import { pushFace } from './paint-browser-portrait-liquify.mjs';
import { assertOnlyUnderBrush, faceEdge, tone } from './paint-browser-portrait-reshape-metrics.mjs';
import { openPortrait, output, runPortraits, sharp } from './paint-browser-portrait-run.mjs';
import { chooseRetouchTool, measureStroke, readRaster } from './paint-browser-retouch-raster.mjs';
import { prepareSpotPortrait } from './paint-browser-spot-portrait-metrics.mjs';

const line = (x1, y1, x2, y2) => ({ from: { x: x1, y: y1 }, to: { x: x2, y: y2 } });
// Push moves the edge of the face inwards. Smudge pulls the hair onto the forehead.
const cases = [
  {
    source: 'astronaut.png',
    name: 'collins',
    jaw: { ...line(266, 157, 256, 157), skin: 248, background: 285 },
    hair: line(226, 74, 226, 92),
  },
  {
    source: 'jemison.jpg',
    name: 'jemison',
    jaw: { ...line(202, 131, 212, 131), skin: 222, background: 185 },
    hair: line(246, 74, 246, 92),
  },
];
const push = { size: 44, strength: 60, feather: 75 };
const brush = { size: 16, feather: 50 };

async function verifyPush(page, name, before, jaw) {
  const { after, undone } = await pushFace(page, push, jaw);
  const area = assertOnlyUnderBrush(before, after, jaw, push.size);
  assert.ok(undone.data.equals(before.data), 'Undo restores every byte');
  const inwards = Math.sign(jaw.skin - jaw.background);
  const shift = (dy) => (faceEdge(after, jaw.from.y + dy, jaw) - faceEdge(before, jaw.from.y + dy, jaw)) * inwards;
  const moved = { middle: shift(0), above: shift(-8), below: shift(8) };
  assert.ok(moved.middle > 2, `${name}: the jaw moves inwards by ${moved.middle} px`);
  for (const side of [moved.above, moved.below])
    assert.ok(side > 0 && side < moved.middle, `${name}: the push fades along the jaw, ${JSON.stringify(moved)}`);
  await writePortraitCrop(sharp, output, `${name}-push-before`, before, jaw);
  await writePortraitCrop(sharp, output, `${name}-push-after`, after, jaw);
  return { moved, ...area };
}

async function verifySmudge(page, name, before, hair) {
  await chooseRetouchTool(page, 'smudge');
  await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
  await writePortraitCrop(sharp, output, `${name}-smudge-before`, before, hair);
  const results = {};
  for (const strength of [30, 80]) {
    const after = await measureStroke(page, { ...brush, strength }, hair.from, hair.to);
    const area = assertOnlyUnderBrush(before, after, hair, brush.size);
    const spot = { x: hair.to.x, y: hair.to.y - 4 };
    results[strength] = { darker: tone(before, spot) - tone(after, spot), ...area };
    await writePortraitCrop(sharp, output, `${name}-smudge-${strength}`, after, hair);
  }
  assert.ok(results[80].darker > 10, `${name}: hair color reaches the forehead ${JSON.stringify(results)}`);
  assert.ok(results[30].darker < results[80].darker / 2, `${name}: low strength carries less`);
  return results;
}

async function verifyPortrait(browser, url, { source, name, jaw, hair }) {
  const asset = await loadPhotographyAsset(source, process.env.PAINT_SPOT_ASSETS);
  const fixture = await prepareSpotPortrait(sharp, asset, jaw.from);
  const { page, errors } = await openPortrait(browser, url, name, fixture, fixture.clean);
  try {
    const before = await readRaster(page);
    assert.ok(before.data.equals(fixture.reference), 'The editor opens the exact portrait pixels');
    const smudge = await verifySmudge(page, name, before, hair);
    const liquify = await verifyPush(page, name, before, jaw);
    assert.deepEqual(errors, []);
    return { name, source, smudge, liquify };
  } finally {
    await page.close();
  }
}

await runPortraits(cases, verifyPortrait, 'reshape-metrics.json');
