// Generated from src/paint/engine/project-layer-decoder.ts. Do not edit directly.
export async function decodeProjectLayers(p, pixels, ports) {
  ports.validateProject(p);
  const { width, height } = p;
  for (const m of p.layers) {
    ports.validateLayer(m);
    ports.validateSource(m.originalRaster, width, height);
  }
  for (const m of p.layers) await ports.validateImages(m, width, height);
  const layers = [];
  for (const m of p.layers) {
    const key = ports.recovery && Number.isInteger(m.pixelId) ? m.pixelId : null;
    const shared = key === null ? null : pixels.get(key);
    if (ports.recovery && !shared) ports.reserve(pixels, width, height);
    const item = ports.newLayer(m.name.slice(0, 120), shared ? 1 : width, shared ? 1 : height);
    if (shared) {
      if (shared.width !== width || shared.height !== height) throw Error('Incorrect layer size.');
      item.canvas = shared;
    } else {
      await ports.decodeRaster(m.png, item.canvas, width, height, m.retainedSourcePng === true);
      if (key !== null) pixels.set(key, item.canvas);
    }
    await ports.restoreSource(item, m.originalRaster, width, height);
    layers.push({ ...item, ...ports.metadata(m) });
  }
  const activeId = layers[Number.isInteger(p.active) ? p.active : -1]?.id ?? layers.at(-1).id;
  return { width, height, layers, activeId };
}
