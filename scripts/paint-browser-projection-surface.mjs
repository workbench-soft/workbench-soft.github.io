import assert from 'node:assert/strict';

export async function verifyProjectionSurface(page) {
  const result = await page.evaluate(async () => {
    const { projectRasterLayers } = await import('/paint/modules/raster-projection-surface.js');
    const makeCanvas = () => document.createElement('canvas');
    const canvas = makeCanvas();
    canvas.width = 4;
    canvas.height = 3;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, 4, 3);
    const first = { id: 1, layerKey: 'first', canvas };
    const second = { id: 2, layerKey: 'second', canvas };
    const update = {
      layerId: 'first',
      region: { x: 1, y: 1, w: 1, h: 1 },
      pixels: new Uint8ClampedArray([0, 0, 0, 0]),
    };
    const result = projectRasterLayers([first, second], [update], 4, 3, makeCanvas);
    const pixel = (surface, x, y) => Array.from(surface.getContext('2d').getImageData(x, y, 1, 1).data);
    let rejected = false;
    try {
      projectRasterLayers([first, second], [update, { ...update, layerId: 'missing' }], 4, 3, makeCanvas);
    } catch {
      rejected = true;
    }
    return {
      old: pixel(canvas, 1, 1),
      updated: pixel(result.layers[0].canvas, 1, 1),
      outside: pixel(result.layers[0].canvas, 0, 0),
      unchanged: result.layers[1] === second,
      dirty: result.dirty,
      rejected,
    };
  });
  assert.deepEqual(result, {
    old: [255, 0, 0, 255],
    updated: [0, 0, 0, 0],
    outside: [255, 0, 0, 255],
    unchanged: true,
    dirty: { x: 1, y: 1, w: 1, h: 1 },
    rejected: true,
  });
  console.log('Shared projected raster pixels preserve old canvases and unchanged layers');
}
