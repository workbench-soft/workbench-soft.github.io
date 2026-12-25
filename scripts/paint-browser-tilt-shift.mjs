import assert from 'node:assert/strict';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import { openPortrait, output, runPortraits, sharp } from './paint-browser-portrait-run.mjs';
import { readRaster } from './paint-browser-retouch-raster.mjs';
import { compareTiltShift, tiltShiftFixture } from './paint-browser-tilt-shift-metrics.mjs';
import { verifyTiltShiftRefusals } from './paint-browser-tilt-shift-refusals.mjs';

const cases = [
  { name: 'middle', amount: 60, position: 50, width: 25, angle: 0 },
  { name: 'low and wide', amount: 60, position: 75, width: 40, angle: 0 },
  { name: 'upright', amount: 60, position: 30, width: 20, angle: 90 },
  { name: 'tilted', amount: 100, position: 50, width: 20, angle: 35 },
];
const labels = { amount: 'Blur', position: 'Focus position', width: 'Focus width', angle: 'Focus angle' };

const readPreview = (preview) =>
  preview.evaluate((canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    return { width: canvas.width, bytes: Array.from(data) };
  });

async function openDialog(page, settings) {
  await page.locator('#tiltShift').click();
  const dialog = page.getByRole('dialog', { name: 'Tilt Shift' });
  for (const [key, label] of Object.entries(labels))
    await dialog.getByRole('slider', { name: label, exact: true }).fill(String(settings[key]));
  const preview = dialog.getByRole('img');
  await page.waitForFunction(() => document.querySelector('[role=dialog] canvas')?.ariaBusy === 'false');
  return { dialog, preview };
}

async function verifyCase(page, settings) {
  const undo = page.locator('#undo');
  const before = await readRaster(page);
  assert.equal(await undo.isDisabled(), true);
  const same = async (expected, message) => assert.ok((await readRaster(page)).data.equals(expected.data), message);

  const canceled = await openDialog(page, settings);
  await same(before, 'The picture waits for Apply');
  await canceled.dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await canceled.dialog.waitFor({ state: 'detached' });
  await same(before, 'Cancel keeps every byte');
  assert.equal(await undo.isDisabled(), true, 'Cancel adds no history');

  const { dialog, preview } = await openDialog(page, settings);
  const shown = await readPreview(preview);
  const seen = compareTiltShift(before, { data: Buffer.from(shown.bytes) }, settings);
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  const after = await readRaster(page);
  const applied = compareTiltShift(before, after, settings);
  for (const [place, { detailKept }] of Object.entries({ preview: seen, picture: applied }))
    assert.ok(detailKept < 0.1, `${settings.name}: the ${place} keeps ${detailKept} of its detail outside the band`);

  await undo.click();
  await same(before, 'Undo restores every byte');
  assert.equal(await undo.isDisabled(), true, 'Apply is one history entry');
  await page.locator('#redo').click();
  await same(after, 'Redo restores every byte');
  const raw = { width: before.width, height: before.data.length / 4 / before.width, channels: 4 };
  await sharp(after.data, { raw })
    .png()
    .toFile(`${output}/tilt-shift-${settings.name.replaceAll(' ', '-')}.png`);
  await undo.click();
  return { ...settings, previewDetailKept: seen.detailKept, ...applied };
}

async function verifyTiltShift(browser, url, { source, settings }) {
  const fixture = await tiltShiftFixture(sharp, await loadPhotographyAsset(source, process.env.PAINT_SPOT_ASSETS));
  const { page, errors } = await openPortrait(browser, url, 'forest', fixture, fixture.png);
  try {
    const result = await verifyCase(page, settings);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await page.close();
  }
}

const runs = cases.map((settings) => ({ source: 'yosemite.jpg', settings }));
await runPortraits(runs, verifyTiltShift, 'tilt-shift-metrics.json', verifyTiltShiftRefusals);
