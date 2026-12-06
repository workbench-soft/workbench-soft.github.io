import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { digest, exportEncoded } from './paint-browser-collaboration-utils.mjs';

async function attemptCommands(page, viewer = false) {
  await page.evaluate(async (viewer) => {
    const invoke = window.paintCollaboration.invoke;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 12;
    const context = canvas.getContext('2d');
    context.fillStyle = '#123456';
    context.fillRect(0, 0, 12, 12);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve));
    const file = new File([blob], 'blocked-image.png', { type: 'image/png' });
    await invoke('file-port', 'commands.openFile', [file]);
    await invoke('layer-controls', 'commands.openLayerFile', [file]);
    await invoke('layer-controls', 'commands.actions.layerAdd');
    await invoke('layer-controls', 'commands.actions.layerDuplicate');
    if (viewer) {
      await invoke('layer-controls', 'commands.setOpacity', [20]);
      await invoke('layer-controls', 'commands.setBlend', ['multiply']);
      await invoke('layer-controls', 'commands.commitOpacity');
    }
    await invoke('file-port', 'commands.newImage');
    await invoke('tool-palette', 'commands.activate', ['text', false]);
    await invoke('tool-palette', 'commands.upscale');
    await invoke('property-actions', 'commands.inpaintOpen');
    await invoke('property-actions', 'commands.clear');
  }, viewer);
}

export async function verifySharedAccess(page) {
  const before = await digest(page);
  const updates = await exportEncoded(page);
  await attemptCommands(page);
  assert.equal(await digest(page), before, 'Unsupported shared commands cannot mutate artwork');
  assert.deepEqual(await exportEncoded(page), updates, 'Unsupported tools create no Yjs operations');
  assert.equal(await page.locator('#layerList .layer-row').count(), 1);
  for (const id of ['newDialog', 'textDialog', 'upscaleDialog', 'aiDialog'])
    assert.equal(await page.locator('#' + id).isVisible(), false, id + ' remains closed');

  await page.evaluate(() => window.paintCollaboration.setRole('viewer'));
  if (process.env.PAINT_BROWSER_DIST === '1')
    assert.match(await page.locator('.shared-project-panel').textContent(), /View only/);
  await page.locator('#stage').focus();
  await page.keyboard.press('b');
  await drag(page, { x: 600, y: 200 }, { x: 700, y: 200 });
  await page.keyboard.press('Delete');
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+Shift+z');
  await page.evaluate(async () => {
    await window.paintCollaboration.invoke('file-port', 'commands.undo');
    await window.paintCollaboration.invoke('file-port', 'commands.redo');
  });
  await attemptCommands(page, true);
  assert.equal(await digest(page), before, 'Viewer mouse, keyboard and direct command paths preserve pixels');
  assert.deepEqual(await exportEncoded(page), updates, 'Viewer actions create no shared history');
  assert.equal(await page.locator('#undo').isDisabled(), true);
  assert.equal(await page.locator('#redo').isDisabled(), true);
  await page.evaluate(() => window.paintCollaboration.setRole('editor'));
}
