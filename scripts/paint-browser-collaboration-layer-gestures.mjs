import assert from 'node:assert/strict';
import { applyEncoded, digest, draw, exportEncoded, startStroke } from './paint-browser-collaboration-utils.mjs';
import {
  activeRow,
  exchangeLayers,
  previewOpacity,
  sharedLayers,
  topId,
} from './paint-browser-collaboration-layer-utils.mjs';

export async function verifySharedLayerGestures(first, second) {
  await draw(first, '#008800', { x: 200, y: 450 }, { x: 400, y: 450 });
  await exchangeLayers(first, second);
  const pending = await first.evaluate(() => window.paintCollaboration.status().pendingOperations);
  await previewOpacity(first, [60, 20]);
  await second.locator('#layerOpacity').fill('75');
  await applyEncoded(first, await exportEncoded(second));
  assert.equal(await first.locator('#layerOpacity').inputValue(), '20', 'Remote metadata waits for opacity preview');
  assert.equal((await sharedLayers(first)).find((layer) => layer.id === topId).opacity, 0.75);
  await activeRow(second).getByRole('button', { name: 'Lock Shared top', exact: true }).click();
  await applyEncoded(first, await exportEncoded(second));
  assert.equal(
    await first.locator('#layerOpacity').inputValue(),
    '75',
    'Remote lock cancels opacity preview and restores the queued canonical value',
  );
  assert.equal(
    await first.evaluate(() => window.paintCollaboration.status().pendingOperations),
    pending,
    'Canceled opacity preview creates no local shared command',
  );
  await exchangeLayers(first, second);
  await activeRow(second).getByRole('button', { name: 'Lock Shared top', exact: true }).click();
  await second.locator('#layerOpacity').fill('100');
  await exchangeLayers(first, second);

  for (const kind of ['lock', 'hide']) {
    const before = await digest(first);
    const operations = await first.evaluate(() => window.paintCollaboration.rasterCount());
    await first.locator('[data-tool="brush"]').click();
    await first.locator('#color').fill('#ff6600');
    await startStroke(first, { x: 200, y: 200 }, { x: 400, y: 200 });
    const label = kind === 'lock' ? 'Lock Shared top' : 'Visibility of Shared top';
    // Firefox has one mouse for all windows, and the first editor holds it.
    await activeRow(second).getByRole('button', { name: label, exact: true }).press('Space');
    await applyEncoded(first, await exportEncoded(second));
    assert.equal(
      await first.evaluate(() => window.paintCollaboration.invoke('collaboration-editor', 'busy')),
      false,
      `Remote ${kind} immediately cancels the held provisional stroke`,
    );
    await first.mouse.up();
    await exchangeLayers(first, second);
    assert.equal(
      await first.evaluate(() => window.paintCollaboration.rasterCount()),
      operations,
      `Remote ${kind} cannot commit the canceled local stroke`,
    );
    await activeRow(second).getByRole('button', { name: label, exact: true }).click();
    await exchangeLayers(first, second);
    assert.equal(await digest(first), before, `Unlock/show restores the exact canvas after ${kind} cancellation`);
  }
}
