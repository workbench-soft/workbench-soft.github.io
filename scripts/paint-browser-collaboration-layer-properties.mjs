import assert from 'node:assert/strict';
import {
  activeRow,
  assertLayerIdentity,
  captureLayerIdentity,
  exchangeLayers,
  previewOpacity,
  renameActive,
  rowNamed,
  sharedLayers,
  topId,
} from './paint-browser-collaboration-layer-utils.mjs';

export async function verifySharedLayerProperties(first, second) {
  await Promise.all([captureLayerIdentity(first), captureLayerIdentity(second)]);
  await renameActive(first, 'Foreground');
  await exchangeLayers(first, second);
  assert.equal(await activeRow(second).locator('.layer-select span').textContent(), 'Foreground');

  const before = await first.evaluate(() => window.paintCollaboration.status().pendingOperations);
  await previewOpacity(first, [80, 60, 40]);
  assert.equal(
    (await sharedLayers(first)).find((layer) => layer.id === topId).opacity,
    1,
    'Slider preview stays local',
  );
  await first.locator('#layerOpacity').dispatchEvent('change');
  await exchangeLayers(first, second);
  assert.equal(
    await first.evaluate(() => window.paintCollaboration.status().pendingOperations),
    before + 1,
    'Several opacity preview events create one shared command on settle',
  );
  assert.equal((await sharedLayers(second)).find((layer) => layer.id === topId).opacity, 0.4);
  await first.locator('#undo').click();
  await exchangeLayers(first, second);
  assert.equal(await first.locator('#layerOpacity').inputValue(), '100', 'One Undo restores the whole slider edit');
  await first.locator('#redo').click();
  await exchangeLayers(first, second);
  assert.equal(await second.locator('#layerOpacity').inputValue(), '40');

  await first.locator('#layerBlend').selectOption('multiply');
  await exchangeLayers(first, second);
  assert.equal(await second.locator('#layerBlend').inputValue(), 'multiply');
  await activeRow(first).getByRole('button', { name: 'Visibility of Foreground', exact: true }).click();
  await exchangeLayers(first, second);
  assert.equal(
    await activeRow(second)
      .getByRole('button', { name: 'Visibility of Foreground', exact: true })
      .getAttribute('aria-pressed'),
    'false',
  );
  await activeRow(first).getByRole('button', { name: 'Visibility of Foreground', exact: true }).click();
  await activeRow(first).getByRole('button', { name: 'Lock Foreground', exact: true }).click();
  await exchangeLayers(first, second);
  assert.equal(
    await activeRow(second).getByRole('button', { name: 'Lock Foreground', exact: true }).getAttribute('aria-pressed'),
    'true',
  );
  await activeRow(first).getByRole('button', { name: 'Lock Foreground', exact: true }).click();

  await first.locator('#layerDown').click();
  await exchangeLayers(first, second);
  assert.deepEqual(
    (await sharedLayers(first)).map((layer) => layer.id[0]),
    ['a', 'c', 'b'],
  );
  await rowNamed(first, 'Foreground').dragTo(rowNamed(first, 'Shared ink'));
  await exchangeLayers(first, second);
  assert.deepEqual(
    (await sharedLayers(first)).map((layer) => layer.id[0]),
    ['c', 'a', 'b'],
    'Sidebar drag order is authored through the shared layer command',
  );
  await first.locator('#undo').click();
  await exchangeLayers(first, second);
  assert.deepEqual(
    (await sharedLayers(first)).map((layer) => layer.id[0]),
    ['a', 'c', 'b'],
  );
  await Promise.all([assertLayerIdentity(first), assertLayerIdentity(second)]);
}
