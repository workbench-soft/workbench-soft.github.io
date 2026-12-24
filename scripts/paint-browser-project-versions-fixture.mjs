import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';

const keys = 'exposure brightness contrast highlights shadows whites blacks temperature tint saturation vibrance'.split(
  ' ',
);
const recipe = (exposure) => ({
  version: 1,
  strength: 100,
  values: Object.fromEntries(keys.map((key) => [key, key === 'exposure' ? exposure : 0])),
});
const record = (id, exposure, extra) => ({ id: id.repeat(32), enabled: true, recipe: recipe(exposure), ...extra });

// A gradient mask, so one wrong alpha level changes the artwork.
export const mask = (() => {
  const [width, height] = [20, 12];
  const alpha = Uint8Array.from({ length: width * height }, (_, i) => (i * 37) % 256);
  return { format: 'alpha8', x: 6, y: 5, width, height, data: Buffer.from(alpha).toString('base64') };
})();

/** One project per format version. Two adds a masked correction, three adds stacks and a composition correction. */
export async function versionedProjects(page) {
  const one = await projectAdmissionFixture(page);
  const corrected = (colorCorrection) =>
    one.layers.map((layer, index) => (index ? layer : { ...layer, colorCorrection }));
  return {
    1: one,
    2: { ...one, version: 2, layers: corrected({ version: 2, enabled: true, recipe: recipe(-1), mask }) },
    3: {
      ...one,
      version: 3,
      layers: corrected({ version: 3, records: [record('1', -1, { mask }), record('2', 0.4)] }),
      compositionCorrection: { version: 3, records: [record('3', -0.5)] },
    },
  };
}

/** Opening a project adds the default advanced fields. Without them it must equal the file. */
export const withoutDefaults = (project) =>
  JSON.parse(JSON.stringify(project), (key, value) => {
    if (key !== 'recipe') return value;
    const { advanced: _advanced, ...basic } = value;
    return { ...basic, version: 1 };
  });

/** Writes a record as an older editor left it, without Recent metadata. Private WebKit stores bytes, not Blobs. */
export async function seedRecoveryRecord(page, id, states) {
  const bytes = page.context().browser().browserType().name() === 'webkit';
  await page.evaluate(
    async ({ id, serialized, bytes }) => {
      const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
      const { project, undo, redo } = JSON.parse(serialized);
      for (const state of [project, undo, redo]) {
        for (const raster of state.layers.flatMap((layer) => [layer, layer.originalRaster ?? []]).flat())
          raster.png = await (await fetch(raster.png))[bytes ? 'arrayBuffer' : 'blob']();
      }
      const db = await openRecoveryDatabase();
      try {
        await runRecoveryTransaction(db, 'readwrite', (store) =>
          store.put({ id, name: id, updated: Date.now(), project, baseline: project, undo: [undo], redo: [redo] }),
        );
      } finally {
        db.close();
      }
    },
    { id, serialized: JSON.stringify(states), bytes },
  );
}
