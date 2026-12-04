// Generated from src/paint/engine/shared-source-capture.ts. Do not edit directly.
export function createSharedLayerCapture(cache) {
  const pixels = new Map();
  const read = (canvas) => {
    let value = pixels.get(canvas);
    if (!value) {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas pixels are unavailable.');
      value = context.getImageData(0, 0, canvas.width, canvas.height).data;
      pixels.set(canvas, value);
    }
    return value;
  };
  return (layer, order) => {
    const object = {};
    for (const key of ['text', 'objectLayer', 'objectSourceKey', 'objectOrigin'])
      if (layer[key] !== undefined) Object.assign(object, { [key]: structuredClone(layer[key]) });
    const original = cache.record(layer.canvas);
    if (original)
      object.originalRaster = {
        width: original.canvas.width,
        height: original.canvas.height,
        pixels: read(original.canvas),
        bounds: { ...original.bounds },
        matrix: [...original.matrix],
      };
    return {
      id: layer.layerKey,
      order,
      name: layer.name,
      visible: layer.visible,
      locked: layer.locked,
      opacity: layer.opacity,
      blend: layer.blend,
      pixels: read(layer.canvas),
      object: Object.keys(object).length ? object : null,
    };
  };
}
export function captureSharedSource(state, cache) {
  const capture = createSharedLayerCapture(cache);
  return {
    width: state.width,
    height: state.height,
    layers: state.layers.map((layer, index) => capture(layer, layer.sharedOrder ?? index * 1024)),
  };
}
export function sharedSourceSummary(state, cache) {
  const surfaces = new Set(state.layers.map((layer) => layer.canvas));
  const originals = new Set();
  for (const layer of state.layers) {
    const original = cache.record(layer.canvas)?.canvas;
    if (original) originals.add(original);
  }
  for (const canvas of originals) surfaces.add(canvas);
  return {
    bytes: [...surfaces].reduce((sum, canvas) => sum + canvas.width * canvas.height * 4, 0),
    originals: originals.size,
    textLayers: state.layers.filter((layer) => !!layer.text).length,
  };
}
