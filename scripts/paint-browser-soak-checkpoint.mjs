import assert from 'node:assert/strict';

async function readSoakCheckpoint(page, previous, y) {
  // page.evaluate awaits async IndexedDB work; waitForFunction can treat the
  // returned Promise as truthy before its checkpoint payload is available.
  return page.evaluate(
    async ({ previous, y }) => {
      if (!document.querySelector('#recoveryStatus')?.textContent.startsWith('Saved locally:')) return null;
      const id = sessionStorage.getItem('paint-recent-project');
      if (!id) return null;
      const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        const record = await runRecoveryTransaction(db, 'readonly', (store) => store.get(id));
        if (!record || record.updated <= previous) return null;
        const raster = record.project.layers[0].png;
        const bitmap = await createImageBitmap(
          raster instanceof Blob ? raster : new Blob([raster], { type: 'image/png' }),
        );
        try {
          const sample = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
          const ctx = sample.getContext('2d');
          ctx.drawImage(bitmap, 1500, y, 1, 1, 0, 0, 1, 1);
          const rgba = [...ctx.getImageData(0, 0, 1, 1).data];
          if (rgba.join() !== '0,0,0,255' || record.redo.length !== 0) return null;
          const snapshots = [record.project, record.baseline, ...record.undo, ...record.redo];
          const pixels = new Set(snapshots.flatMap((project) => project.layers.map((layer) => layer.pixelId)));
          return {
            updated: record.updated,
            undo: record.undo.length,
            redo: record.redo.length,
            uniqueRasters: pixels.size,
          };
        } finally {
          bitmap.close();
        }
      } finally {
        db.close();
      }
    },
    { previous, y },
  );
}

export async function waitForSoakCheckpoint(page, previous, y) {
  const deadline = Date.now() + 60_000;
  let checkpoint = null;
  while (!checkpoint && Date.now() < deadline) {
    checkpoint = await readSoakCheckpoint(page, previous, y);
    if (!checkpoint) await page.waitForTimeout(500);
  }
  assert.ok(checkpoint, 'Timed out waiting for a durable checkpoint and matching raster pixels.');
  assert.equal(checkpoint.undo, 3);
  assert.equal(checkpoint.redo, 0);
  assert.equal(checkpoint.uniqueRasters, 5, 'original, current and three prior raster snapshots');
  return checkpoint;
}
