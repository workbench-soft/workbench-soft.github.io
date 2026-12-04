import assert from 'node:assert/strict';
import { digest, exportEncoded } from './paint-browser-collaboration-utils.mjs';
import { exchangeLayers, renameActive, rowNamed } from './paint-browser-collaboration-layer-utils.mjs';

export async function verifySharedLayerAccess(first, second) {
  await first.evaluate(() => window.paintCollaboration.setRole('viewer'));
  const before = await digest(first);
  const encoded = await exportEncoded(first);
  for (const id of ['layerBlend', 'layerOpacity', 'layerRename', 'layerUp', 'layerDown', 'layerAdd', 'layerDuplicate'])
    assert.equal(await first.locator('#' + id).isDisabled(), true, id + ' is visibly unavailable to viewers');
  const toggles = first.locator('#layerList').getByRole('button', { name: /^(Visibility of |Lock )/ });
  assert.equal(await toggles.count(), 6);
  for (const toggle of await toggles.all()) assert.equal(await toggle.isDisabled(), true);
  await rowNamed(first, 'Shared middle').locator('.layer-select').click();
  await first.evaluate(async () => {
    const invoke = window.paintCollaboration.invoke;
    const { rows } = await invoke('layer-port', 'getState');
    await invoke('layer-port', 'actions.toggle', [rows[0].id, 'visible']);
    await invoke('layer-port', 'actions.toggle', [rows[0].id, 'locked']);
    await invoke('layer-port', 'actions.move', [rows[0].id, rows[2].id]);
    await invoke('layer-port', 'actions.rename', [rows[0].id]);
    await invoke('layer-controls', 'commands.setOpacity', [20]);
    await invoke('layer-controls', 'commands.commitOpacity');
    await invoke('layer-controls', 'commands.setBlend', ['multiply']);
    await invoke('layer-controls', 'commands.actions.layerDown');
    await invoke('layer-controls', 'commands.actions.layerUp');
  });
  assert.deepEqual(await exportEncoded(first), encoded, 'Viewer direct layer command paths produce no shared writes');
  assert.equal(await digest(first), before, 'Viewer direct layer commands preserve artwork');
  assert.equal(await first.locator('#undo').isDisabled(), true);
  await renameActive(second, 'Peer title');
  await exchangeLayers(first, second);
  assert.equal(await rowNamed(first, 'Peer title').count(), 1, 'Viewer receives live peer metadata');
  assert.equal(await first.locator('#layerRename').isDisabled(), true);
}
