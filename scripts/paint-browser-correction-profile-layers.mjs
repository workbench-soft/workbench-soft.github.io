import assert from 'node:assert/strict';
import {
  assertTaggedSource,
  openPaint,
  openProfileProject as openProject,
  reloadRecoveredProfile,
  saveProfileProject as saveProject,
  taggedLayerFile,
} from './paint-browser-correction-profile-fixture.mjs';

async function blankProject(page, width, height) {
  const png = await page.evaluate(
    ({ width, height }) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      return canvas.toDataURL('image/png');
    },
    { width, height },
  );
  return Buffer.from(
    JSON.stringify({
      format: 'workbench-paint',
      version: 1,
      width,
      height,
      active: 0,
      layers: [{ name: 'Blank', visible: true, locked: false, opacity: 1, blend: 'source-over', png }],
    }),
  );
}

function assertArchivedLayer(project, matrix) {
  const { layers } = JSON.parse(project);
  assert.equal(layers.length, 2);
  const layer = layers.find(({ name }) => name === 'icc-layer.png');
  assert.ok(layer, 'the ICC PNG became its own layer');
  if (matrix) {
    assert.equal(layer.retainedSourcePng, undefined, 'the document-sized layer stores the working projection');
    assert.deepEqual(layer.originalRaster.matrix, matrix);
    assert.deepEqual([layer.originalRaster.width, layer.originalRaster.height], [4, 2]);
    assertTaggedSource(layer.originalRaster);
  } else {
    assert.equal(layer.originalRaster, undefined, 'same-size import needs no extra canvas');
    assertTaggedSource(layer);
  }
}

async function verifyBake(page, matrix) {
  const open = () => page.locator('#colorCorrection').click();
  const dialog = page.getByRole('dialog', { name: 'Color correction', exact: true });
  await open();
  const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
  await exposure.fill('0.5');
  await exposure.blur();
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assertArchivedLayer(await saveProject(page), matrix);
  await open();
  await dialog.getByRole('button', { name: 'Bake adjustments', exact: true }).click();
  await dialog.getByRole('button', { name: 'Bake now', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  const layer = JSON.parse(await saveProject(page)).layers.find(({ name }) => name === 'icc-layer.png');
  assert.equal(layer.retainedSourcePng, undefined);
  assert.equal(layer.originalRaster, undefined);
  await page.locator('#undo').click();
  assertArchivedLayer(await saveProject(page), matrix);
}

export async function verifyTaggedProfileLayers(browser, url) {
  const cases = [
    { width: 4, height: 2 },
    { width: 8, height: 4, matrix: [1, 0, 0, 1, 2, 1] },
    { width: 2, height: 1, matrix: [0.5, 0, 0, 0.5, 0, 0] },
  ];
  for (const { width, height, matrix } of cases) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
    try {
      await openPaint(page, url);
      await openProject(page, 'blank.paint.json', await blankProject(page, width, height));
      await page.locator('#layerFile').setInputFiles(taggedLayerFile());
      await page.waitForFunction(() => document.querySelectorAll('#layerList .layer-row').length === 2);
      const project = await saveProject(page);
      assertArchivedLayer(project, matrix);
      await openProject(page, 'icc-layer.paint.json', project);
      assertArchivedLayer(await saveProject(page), matrix);
      await reloadRecoveredProfile(page, 'icc-layer.paint.json');
      assertArchivedLayer(await saveProject(page), matrix);
      await verifyBake(page, matrix);
    } finally {
      await page.close();
    }
  }
  console.log(
    'W08 same-size, padded and downscaled ICC layer sources survive project reopen, recovery and Undo of Bake',
  );
}
