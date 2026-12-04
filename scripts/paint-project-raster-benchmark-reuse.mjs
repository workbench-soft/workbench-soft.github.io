export async function measureProjectRasterReuse(page) {
  return page.evaluate(async () => {
    const { project, transforms } = window.paintRasterModules;
    const snapshot = window.paintRasterRecoverySnapshot;
    const originalSlice = Blob.prototype.slice;
    let reads = 0;
    Blob.prototype.slice = function (...args) {
      if (args[0] === 0 && args[1] === 33) reads++;
      return originalSlice.apply(this, args);
    };
    const makeCanvas = (width, height) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas;
    };
    try {
      const samples = [];
      for (let round = 0; round < 9; round++) {
        const visible = makeCanvas(snapshot.width, snapshot.height);
        const original = makeCanvas(4000, 2000);
        const pixels = new Map([
          [0, visible],
          [1, original],
        ]);
        const cache = transforms.createRasterTransformCache();
        reads = 0;
        let id = 0;
        const start = performance.now();
        for (let index = 0; index < 52; index++) {
          const state = await project.decodeProject(snapshot, {
            recovery: true,
            pixels,
            cache,
            blendModes: new Set(['source-over']),
            limits: { maxPixels: 8_000_000, maxLayers: 32, maxLayerPixels: 32_000_000 },
            newLayer: (name, width, height) => ({ id: ++id, name, canvas: makeCanvas(width, height) }),
          });
          if (state.layers[0].canvas !== visible) throw Error('Shared surface identity changed');
        }
        samples.push({ elapsedMs: performance.now() - start, headerReads: reads, snapshots: 52, uniquePngs: 2 });
        visible.width = visible.height = original.width = original.height = 1;
      }
      const sorted = samples.map((sample) => sample.elapsedMs).sort((a, b) => a - b);
      return { samples, medianMs: sorted[4], maxMs: sorted.at(-1) };
    } finally {
      Blob.prototype.slice = originalSlice;
    }
  });
}
