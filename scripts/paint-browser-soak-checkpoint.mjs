import assert from 'node:assert/strict';

export async function waitForSoakCheckpoint(page, previous, y) {
  const handle = await page.waitForFunction(
    async ({ previous, y }) => {
      if (!document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:')) return false;
      const id = sessionStorage.getItem('paint-recent-project');
      if (!id) return false;
      const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        const record = await runRecoveryTransaction(db, 'readonly', (store) => store.get(id));
        if (!record || record.updated <= previous) return false;
        const raster = record.project.layers[0].png;
        const bitmap = await createImageBitmap(
          raster instanceof Blob ? raster : new Blob([raster], { type: 'image/png' }),
        );
        try {
          const sample = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
          const ctx = sample.getContext('2d');
          ctx.drawImage(bitmap, 1500, y, 1, 1, 0, 0, 1, 1);
          const rgba = [...ctx.getImageData(0, 0, 1, 1).data];
          if (rgba.join() !== '0,0,0,255' || record.redo.length !== 0) return false;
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
    { polling: 500, timeout: 60_000 },
  );
  try {
    const checkpoint = await handle.jsonValue();
    assert.equal(checkpoint.undo, 3);
    assert.equal(checkpoint.redo, 0);
    assert.equal(checkpoint.uniqueRasters, 5, 'original, current and three prior raster snapshots');
    return checkpoint;
  } finally {
    await handle.dispose();
  }
}
