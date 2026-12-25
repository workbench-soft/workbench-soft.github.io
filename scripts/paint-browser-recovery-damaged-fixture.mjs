import { storedPng } from './paint-browser-engine-steps.mjs';

/** The Undo and Redo steps differ from the artwork, so each one is recognizable. */
export const steps = (project) => ({
  undo: { ...project, layers: project.layers.map((layer, index) => (index ? layer : { ...layer, opacity: 0.5 })) },
  redo: { ...project, layers: project.layers.map((layer, index) => (index ? layer : { ...layer, visible: false })) },
});

export async function seedCorruptHistory(page, project) {
  await page.evaluate(
    async ([serialized, read]) => {
      // The states share layer objects, so each one needs its own copy before the Blobs replace the URLs.
      const states = JSON.parse(serialized);
      const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
        await import('/paint/modules/recovery-store.js');
      for (const { layers } of Object.values(states)) {
        for (const layer of layers) {
          layer.png = await (await fetch(layer.png))[read]();
          if (layer.originalRaster) layer.originalRaster.png = await (await fetch(layer.originalRaster.png))[read]();
        }
      }
      const { project, undo, redo } = states;
      const corrupt = structuredClone(project);
      const broken = new Uint8Array([0]);
      corrupt.layers[1].png = read === 'blob' ? new Blob([broken], { type: 'image/png' }) : broken.buffer;
      const history = { project, baseline: project, undo: [undo], redo: [redo] };
      const candidates = [
        { ...history, id: 'corrupt-baseline', name: 'Corrupt baseline', baseline: corrupt },
        { ...history, id: 'corrupt-undo', name: 'Corrupt Undo', undo: [corrupt, undo] },
        { ...history, id: 'corrupt-redo', name: 'Corrupt Redo', redo: [corrupt, redo] },
      ];
      const db = await openRecoveryDatabase();
      try {
        await runRecoveryTransaction(db, 'readwrite', (store) =>
          Promise.all(candidates.map((item) => writeRecoveryProject(store, { ...item, updated: Date.now() }))),
        );
      } finally {
        db.close();
      }
    },
    [JSON.stringify({ project, ...steps(project) }), storedPng],
  );
}
