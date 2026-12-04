import assert from 'node:assert/strict';
import { exchange } from './paint-browser-collaboration-utils.mjs';

export const topId = 'c'.repeat(32);
export const sharedLayers = (page) => page.evaluate(() => window.paintCollaboration.layers());
export const activeRow = (page) => page.locator('#layerList .layer-row[data-active="true"]');
export const rowNamed = (page, name) => page.locator('#layerList .layer-row').filter({ hasText: name });

export async function exchangeLayers(first, second) {
  await exchange(first, second);
  assert.deepEqual(await sharedLayers(first), await sharedLayers(second), 'Layer metadata converges across engines');
  for (const page of [first, second])
    assert.equal(await page.evaluate(() => window.paintCollaboration.snapshot().status), 'connected');
}

export async function renameActive(page, name) {
  if (process.env.PAINT_BROWSER_DIST !== '1') {
    page.once('dialog', (dialog) => dialog.accept(name));
    await page.locator('#layerRename').click();
  } else {
    await page.locator('#layerRename').click();
    const dialog = page.getByRole('dialog', { name: 'Rename layer' });
    await dialog.getByRole('textbox', { name: 'Layer name' }).fill(name);
    await dialog.getByRole('button', { name: 'Rename', exact: true }).click();
  }
  assert.equal(await activeRow(page).locator('.layer-select span').textContent(), name);
}

export async function previewOpacity(page, values) {
  await page.locator('#layerOpacity').evaluate((input, values) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    for (const value of values) {
      set.call(input, String(value));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, values);
}

export async function captureLayerIdentity(page) {
  await page.evaluate(async () => {
    const state = await window.paintCollaboration.invoke('layer-port', 'getState');
    window.paintLayerIdentity = {
      activeId: state.activeId,
      canvases: new Map(state.rows.map((row) => [row.id, row.canvas])),
      rows: [...document.querySelectorAll('#layerList .layer-row')],
    };
  });
}

export async function assertLayerIdentity(page) {
  assert.equal(
    await page.evaluate(async () => {
      const state = await window.paintCollaboration.invoke('layer-port', 'getState');
      const before = window.paintLayerIdentity;
      return (
        state.activeId === before.activeId &&
        state.rows.every((row) => before.canvases.get(row.id) === row.canvas) &&
        before.rows.every((row) => row.isConnected)
      );
    }),
    true,
    'Metadata projection preserves layer IDs, canvases, active layer and keyed sidebar rows',
  );
}
