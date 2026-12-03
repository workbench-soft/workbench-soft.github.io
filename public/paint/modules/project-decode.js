import { validateProject, validateLayer, layerMetadata } from './project-format.js';

export async function decodeProject(p, { limits, blendModes, recovery, newLayer, pixels = new Map() }) {
  validateProject(p, limits);
  const { width, height } = p;
  for (const m of p.layers) validateLayer(m, blendModes, recovery);
  const layers = [];
  for (const m of p.layers) {
    const key = recovery && Number.isInteger(m.pixelId) ? m.pixelId : null;
    const shared = key === null ? null : pixels.get(key);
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
        if (key !== null) {
          pixels.set(key, item.canvas);
          const total = [...pixels.values()].reduce((n, c) => n + c.width * c.height * 4, 0);
          if (total > 384 * 1024 * 1024) throw Error('Project history is too large to restore safely.');
        }
      } finally {
        if (recovery) URL.revokeObjectURL(url);
      }
    }
    layers.push({ ...item, ...layerMetadata(m) });
  }
  const activeId = layers[Number.isInteger(p.active) ? p.active : -1]?.id ?? layers.at(-1).id;
  return { width, height, layers, activeId };
}
