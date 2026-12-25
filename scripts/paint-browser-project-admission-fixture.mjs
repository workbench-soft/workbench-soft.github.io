import { engine } from './paint-browser-engine-steps.mjs';

// The PNGs come from Paint's own writer, so an unchanged layer is saved as the same bytes.
export async function projectAdmissionFixture(page) {
  return page.evaluate(async () => {
    const { encodeRgbaPng } = await import('/paint/modules/export-rgba-png.js');
    const png = async (canvas) => {
      const blob = await encodeRgbaPng(canvas.getContext('2d'), canvas.width, canvas.height);
      return 'data:image/png;base64,' + btoa(String.fromCharCode(...new Uint8Array(await blob.arrayBuffer())));
    };
    const source = document.createElement('canvas');
    source.width = 80;
    source.height = 60;
    const drawing = source.getContext('2d');
    drawing.fillStyle = '#f6eedc';
    drawing.fillRect(0, 0, 80, 60);
    drawing.fillStyle = '#263b69';
    drawing.fillRect(8, 8, 20, 16);
    const raster = document.createElement('canvas');
    raster.width = 40;
    raster.height = 30;
    raster.getContext('2d').drawImage(source, 0, 0, 40, 30);
    const metadata = { visible: true, locked: false, opacity: 1, blend: 'source-over', text: null };
    const originalRaster = {
      width: 80,
      height: 60,
      bounds: { x: 0, y: 0, w: 80, h: 60 },
      matrix: [0.5, 0, 0, 0.5, 0, 0],
      png: await png(source),
    };
    const base = {
      ...metadata,
      name: 'Retained original',
      layerKey: '1'.repeat(32),
      png: await png(raster),
      originalRaster,
    };
    raster.getContext('2d').clearRect(0, 0, 40, 30);
    const ink = { ...metadata, name: 'Ink', layerKey: '2'.repeat(32), png: await png(raster) };
    return { format: 'workbench-paint', version: 1, width: 40, height: 30, active: 1, layers: [base, ink] };
  });
}

export function invalidAdmissionProjects(fixture) {
  return [
    { source: false, png: 'data:image/png;base64,AA==' },
    { source: false, png: fixture.layers[0].originalRaster.png },
    { source: true, png: 'data:image/png;base64,AA==' },
    { source: true, png: fixture.layers[1].png },
  ].map(({ source, png }) => {
    const project = structuredClone(fixture);
    if (source) project.layers[0].originalRaster.png = png;
    else project.layers[1].png = png;
    return project;
  });
}

export async function writeAdmissionDrafts(page, projects) {
  // A private WebKit window can't store a Blob. The editor stores an ArrayBuffer there.
  const read = engine === 'webkit' ? 'arrayBuffer' : 'blob';
  await page.evaluate(
    async ([candidates, read]) => {
      const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
        await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        for (const [index, project] of candidates.entries()) {
          for (const layer of project.layers) {
            layer.png = await (await fetch(layer.png))[read]();
            if (layer.originalRaster) {
              layer.originalRaster.png = await (await fetch(layer.originalRaster.png))[read]();
            }
          }
          await runRecoveryTransaction(db, 'readwrite', (store) =>
            writeRecoveryProject(store, {
              id: 'png-admission-' + index,
              name: 'Invalid PNG ' + index,
              updated: Date.now() + index,
              project,
            }),
          );
        }
      } finally {
        db.close();
      }
    },
    [projects, read],
  );
}
