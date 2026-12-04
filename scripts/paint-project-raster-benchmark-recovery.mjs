export async function measureProjectRasterRecovery(page) {
  return page.evaluate(async () => {
    const { project, history, transforms } = window.paintRasterModules;
    const { typical, large } = window.paintRasterFixtures;
    const source = {
      width: large.width,
      height: large.height,
      png: large.blob,
      pixelId: 1,
      bounds: { x: 0, y: 0, w: large.width, h: large.height },
      matrix: [0.24, 0, 0, 0.24, 0, 0],
    };
    const snapshot = {
      format: 'workbench-paint',
      version: 1,
      width: typical.width,
      height: typical.height,
      active: 0,
      layers: [
        {
          name: 'Retained original',
          visible: true,
          locked: false,
          opacity: 1,
          blend: 'source-over',
          png: typical.blob,
          pixelId: 0,
          originalRaster: source,
        },
      ],
    };
    const record = {
      project: snapshot,
      baseline: snapshot,
      undo: Array(25).fill(snapshot),
      redo: Array(25).fill(snapshot),
    };
    window.paintRasterRecoverySnapshot = snapshot;
    const originalSlice = Blob.prototype.slice;
    const originalDecode = HTMLImageElement.prototype.decode;
    let reads = 0;
    let decodes = 0;
    Blob.prototype.slice = function (...args) {
      if (args[0] === 0 && args[1] === 33) reads++;
      return originalSlice.apply(this, args);
    };
    HTMLImageElement.prototype.decode = function (...args) {
      decodes++;
      return originalDecode.apply(this, args);
    };
    try {
      const samples = [];
      for (let round = 0; round < 5; round++) {
        reads = decodes = 0;
        let id = 0;
        const cache = transforms.createRasterTransformCache();
        const start = performance.now();
        const loaded = await history.loadProjectHistory(null, 'benchmark', {
          readDraft: async () => record,
          decode: (state, _id, pixels) =>
            project.decodeProject(state, {
              recovery: true,
              pixels,
              cache,
              blendModes: new Set(['source-over']),
              limits: { maxPixels: 8_000_000, maxLayers: 32, maxLayerPixels: 32_000_000 },
              newLayer: (name, width, height) => {
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                return { id: ++id, name, canvas };
              },
            }),
        });
        const elapsedMs = performance.now() - start;
        if (loaded.past.length !== 25 || loaded.next.length !== 25) throw Error('History not restored');
        const surface = loaded.current.layers[0].canvas;
        if (loaded.past.some((state) => state.layers[0].canvas !== surface)) throw Error('Raster identity lost');
        samples.push({ elapsedMs, headerReads: reads, nativeDecodes: decodes, snapshots: 52, uniquePngs: 2 });
        surface.width = surface.height = 1;
        const original = cache.retained(surface);
        if (original) original.width = original.height = 1;
      }
      const sorted = samples.map((sample) => sample.elapsedMs).sort((a, b) => a - b);
      return { samples, medianMs: sorted[2], maxMs: sorted.at(-1) };
    } finally {
      Blob.prototype.slice = originalSlice;
      HTMLImageElement.prototype.decode = originalDecode;
    }
  });
}
