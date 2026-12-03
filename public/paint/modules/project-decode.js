import { validateProject, validateLayer, layerMetadata } from './project-format.js';
import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { validateRasterSource, restoreRasterSource } from './raster-transform-storage.js';

export async function decodeProject(p, { limits, blendModes, recovery, newLayer, pixels = new Map(), cache }) {
  validateProject(p, limits);
  const { width, height } = p;
  for (const m of p.layers) {
    validateLayer(m, blendModes, recovery);
    validateRasterSource(m.originalRaster, width, height, recovery);
  }
  const layers = [];
  for (const m of p.layers) {
    const key = recovery && Number.isInteger(m.pixelId) ? m.pixelId : null;
    const shared = key === null ? null : pixels.get(key);
    if (recovery && !shared) reserveRecoveryPixels(pixels, width, height);
    const item = newLayer(m.name.slice(0, 120), shared ? 1 : width, shared ? 1 : height);
    if (shared) {
      if (shared.width !== width || shared.height !== height) throw Error('Incorrect layer size.');
      item.canvas = shared;
    } else {
      const bitmap = new Image();
      const url = recovery ? URL.createObjectURL(m.png) : m.png;
      try {
        bitmap.src = url;
        await bitmap.decode();
        if (bitmap.naturalWidth !== width || bitmap.naturalHeight !== height) throw Error('Incorrect layer size.');
        item.canvas.getContext('2d').drawImage(bitmap, 0, 0);
        if (key !== null) pixels.set(key, item.canvas);
      } finally {
        if (recovery) URL.revokeObjectURL(url);
      }
    }
    await restoreRasterSource(item, m.originalRaster, width, height, { cache, pixels, recovery, newLayer });
    layers.push({ ...item, ...layerMetadata(m) });
  }
  const activeId = layers[Number.isInteger(p.active) ? p.active : -1]?.id ?? layers.at(-1).id;
  return { width, height, layers, activeId };
}
