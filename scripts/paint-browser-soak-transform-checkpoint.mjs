import assert from 'node:assert/strict';
import { keys } from './paint-browser-soak-transform-fixture.mjs';

export async function readCheckpoint(page) {
  return page.evaluate(async () => {
    if (!document.querySelector('#recoveryStatus')?.textContent.startsWith('Saved locally:')) return null;
    const id = sessionStorage.getItem('paint-recent-project');
    if (!id) return null;
    const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
    const db = await openRecoveryDatabase();
    try {
      const record = await runRecoveryTransaction(db, 'readonly', (store) => store.get(id));
      if (!record?.project || !record.baseline) return null;
      const states = [record.baseline, ...record.undo, record.project, ...record.redo];
      return {
        id,
        updated: record.updated,
        undo: record.undo.length,
        redo: record.redo.length,
        states: states.map((state) => ({
          active: state.active,
          keys: state.layers.map((layer) => layer.layerKey),
          pixels: state.layers.map((layer) => layer.pixelId),
          original: state.layers[1]?.originalRaster?.pixelId ?? null,
          matrix: state.layers[1]?.originalRaster?.matrix ?? null,
        })),
      };
    } finally {
      db.close();
    }
  });
}

export async function waitTransformCheckpoint(page, previous, count) {
  const deadline = Date.now() + 60_000;
  let checkpoint = null;
  while (Date.now() < deadline) {
    const next = await readCheckpoint(page);
    if (next?.updated > previous && next.states.at(-1)?.matrix?.[4] === count * 10) {
      checkpoint = next;
      break;
    }
    await page.waitForTimeout(500);
  }
  assert.ok(checkpoint, 'Timed out waiting for exact durable transform ' + count);
  assert.equal(checkpoint.undo, 3);
  assert.equal(checkpoint.redo, 0);
  const [baseline, ...states] = checkpoint.states;
  assert.equal(baseline.matrix, null);
  assert.equal(baseline.original, null);
  for (const [index, state] of states.entries()) {
    assert.deepEqual(state.matrix, [1, 0, 0, 1, (count - 3 + index) * 10, 0]);
    assert.equal(state.original, baseline.pixels[1], 'shared immutable transform source');
    assert.equal(state.pixels[0], baseline.pixels[0], 'unchanged background shares its raster');
  }
  for (const state of checkpoint.states) {
    assert.deepEqual(state.keys, keys);
    assert.equal(state.active, 1);
    assert.ok(state.pixels.every(Number.isInteger));
  }
  assert.equal(new Set(checkpoint.states.flatMap((state) => state.pixels)).size, 6, 'six unique full-size rasters');
  return checkpoint;
}
