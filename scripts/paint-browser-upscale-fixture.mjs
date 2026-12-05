// Synthetic result fixtures exercise editor commands, not neural inference.
export async function installUpscaleFixture(page) {
  return page.evaluate(async () => {
    const { awaitPaintPort } = await import(new URL('./modules/paint-port-registry.js', location.href));
    const port = (name) => new Promise((resolve) => awaitPaintPort(document, name, resolve));
    const [upscale, layers] = await Promise.all([port('upscale-dialog'), port('layer-port')]);
    const canvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height });
    const raster = (source) => ({
      width: source.width,
      height: source.height,
      pixels: [...source.getContext('2d').getImageData(0, 0, source.width, source.height).data],
    });
    const base = canvas(3, 2);
    const ink = canvas(3, 2);
    base.getContext('2d').fillStyle = '#a04020';
    base.getContext('2d').fillRect(0, 0, 2, 2);
    ink.getContext('2d').fillStyle = '#204080';
    ink.getContext('2d').fillRect(0, 0, 1, 1);
    window.paintUpscaleFixture = {
      upscale,
      raster,
      pending: [],
      document() {
        return {
          raster: raster(document.getElementById('image')),
          layers: layers.getState().rows.map(({ id, name, visible, locked, active, canvas: source }) => ({
            id,
            name,
            visible,
            locked,
            active,
            raster: raster(source),
          })),
          opacity: document.getElementById('layerOpacity').value,
          blend: document.getElementById('layerBlend').value,
          title: document.title,
        };
      },
      complete() {
        const image = document.getElementById('image');
        const original = canvas(image.width, image.height);
        original.getContext('2d').drawImage(image, 0, 0);
        const result = canvas(6, 4);
        const context = result.getContext('2d');
        context.fillStyle = '#2060a080';
        context.fillRect(0, 0, 4, 3);
        context.fillStyle = '#e04020';
        context.fillRect(0, 0, 1, 1);
        upscale.result.complete(result, original, 8_000_000);
        return raster(result);
      },
      hold() {
        upscale.result.getSnapshot().result.toBlob = (callback) => this.pending.push(callback);
      },
      release(index, success) {
        this.pending[index](success ? new Blob(['stale'], { type: 'image/png' }) : null);
      },
      async decode(bytes) {
        const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
        try {
          const target = canvas(bitmap.width, bitmap.height);
          target.getContext('2d').drawImage(bitmap, 0, 0);
          return raster(target);
        } finally {
          bitmap.close();
        }
      },
    };
    return {
      format: 'workbench-paint',
      version: 1,
      width: 3,
      height: 2,
      active: 1,
      layers: [
        { name: 'Paper', visible: true, locked: true, opacity: 1, blend: 'source-over', png: base.toDataURL() },
        { name: 'Ink', visible: true, locked: false, opacity: 0.7, blend: 'multiply', png: ink.toDataURL() },
      ],
    };
  });
}
