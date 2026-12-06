import assert from 'node:assert/strict';
import { draw } from './paint-browser-collaboration-utils.mjs';
import { pixel } from './paint-browser-move.mjs';
import {
  activeRow,
  exchangeLayers,
  renameActive,
  sharedLayers,
  topId,
} from './paint-browser-collaboration-layer-utils.mjs';

export async function verifySharedLayerHistory(first, second) {
  await draw(first, '#ff0000', { x: 200, y: 200 }, { x: 350, y: 200 });
  await exchangeLayers(first, second);
  await draw(second, '#0000ff', { x: 400, y: 200 }, { x: 550, y: 200 });
  await exchangeLayers(first, second);
  await renameActive(first, 'Mixed history');
  await first.locator('#layerDown').click();
  await exchangeLayers(first, second);
  await first.locator('#undo').click();
  await exchangeLayers(first, second);
  assert.deepEqual(
    (await sharedLayers(first)).map((layer) => layer.id[0]),
    ['a', 'b', 'c'],
  );
  assert.equal(await activeRow(first).locator('.layer-select span').textContent(), 'Mixed history');
  await first.locator('#undo').click();
  await exchangeLayers(first, second);
  assert.equal(await activeRow(first).locator('.layer-select span').textContent(), 'Shared top');
  assert.deepEqual(await pixel(first, 250, 200), [255, 0, 0, 255]);
  await first.locator('#undo').click();
  await exchangeLayers(first, second);
  assert.deepEqual(await pixel(first, 250, 200), [255, 255, 255, 255], 'Third mixed Undo removes the local stroke');
  assert.deepEqual(await pixel(first, 450, 200), [0, 0, 255, 255], 'Peer stroke survives local mixed history Undo');
  assert.equal(await first.locator('#undo').isDisabled(), true);
  for (let step = 0; step < 3; step++) await first.locator('#redo').click();
  await exchangeLayers(first, second);
  assert.deepEqual(await pixel(first, 250, 200), [255, 0, 0, 255]);
  assert.equal((await sharedLayers(first)).find((layer) => layer.id === topId).name, 'Mixed history');

  await first.locator('#layerBlend').selectOption('multiply');
  await exchangeLayers(first, second);
  await second.locator('#layerBlend').selectOption('screen');
  await exchangeLayers(first, second);
  await first.locator('#undo').click();
  await exchangeLayers(first, second);
  assert.equal(
    (await sharedLayers(first)).find((layer) => layer.id === topId).blend,
    'screen',
    'Own Undo never restores an older value over a visible peer overwrite',
  );
  assert.equal(await first.evaluate(() => window.paintCollaboration.rasterCount()), 2);
}
