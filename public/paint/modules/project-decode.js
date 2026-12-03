import { validateProject, validateLayer, layerMetadata } from './project-format.js';

export async function decodeProject(p, { limits, blendModes, recovery, newLayer }) {
  validateProject(p, limits);
  const { width, height } = p;
  // Validate every layer before allocating canvases or decoding images.
  for (const m of p.layers) validateLayer(m, blendModes, recovery);
  const layers = [];
  for (const m of p.layers) {
    const bitmap = new Image();
    const url = recovery ? URL.createObjectURL(m.png) : m.png;
    try {
      bitmap.src = url;
      await bitmap.decode();
      if (bitmap.naturalWidth !== width || bitmap.naturalHeight !== height) throw Error('Incorrect layer size.');
      const item = newLayer(m.name.slice(0, 120), width, height);
      item.canvas.getContext('2d').drawImage(bitmap, 0, 0);
      layers.push({ ...item, ...layerMetadata(m) });
    } finally {
      if (recovery) URL.revokeObjectURL(url);
    }
  }
  const activeId = layers[Number.isInteger(p.active) ? p.active : -1]?.id ?? layers.at(-1).id;
  return { width, height, layers, activeId };
}
