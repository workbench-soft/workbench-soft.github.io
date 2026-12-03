import { validText } from './text-metadata.js';
import { objectMetadata } from './smart-object-layers.js';
import { encodeRasterSource } from './raster-transform-storage.js';

export function projectHeader(width, height, layers, activeId) {
  return {
    format: 'workbench-paint',
    version: 1,
    width,
    height,
    active: layers.findIndex((item) => item.id === activeId),
  };
}

export function encodeProject(width, height, layers, activeId, cache) {
  return {
    ...projectHeader(width, height, layers, activeId),
    layers: layers.map(({ canvas, id: _id, ...metadata }) => {
      const originalRaster = encodeRasterSource(canvas, cache);
      return {
        ...metadata,
        png: canvas.toDataURL('image/png'),
        ...(originalRaster ? { originalRaster } : {}),
      };
    }),
  };
}

export function validateProject(p, limits) {
  if (!p || typeof p !== 'object') throw Error('Invalid project.');
  const { width: w, height: h, layers } = p;
  if (
    p.format !== 'workbench-paint' ||
    p.version !== 1 ||
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    w < 1 ||
    h < 1 ||
    w > 8192 ||
    h > 8192 ||
    w * h > limits.maxPixels ||
    !Array.isArray(layers) ||
    layers.length < 1 ||
    layers.length > limits.maxLayers ||
    w * h * layers.length > limits.maxLayerPixels
  )
    throw Error('Invalid project dimensions or layer count.');
  const keys = new Set();
  for (const layer of layers) {
    if (layer?.layerKey === undefined) continue;
    if (!validLayerKey(layer.layerKey) || keys.has(layer.layerKey)) throw Error('Invalid or duplicate layer identity.');
    keys.add(layer.layerKey);
  }
}

function validLayerKey(key) {
  return typeof key === 'string' && /^[a-f0-9]{32}$/.test(key);
}

export function validateLayer(m, blendModes, recovery) {
  if (
    !m ||
    typeof m.name !== 'string' ||
    typeof m.visible !== 'boolean' ||
    typeof m.locked !== 'boolean' ||
    !Number.isFinite(m.opacity) ||
    m.opacity < 0 ||
    m.opacity > 1 ||
    !blendModes.has(m.blend) ||
    (recovery
      ? !(m.png instanceof Blob) || m.png.type !== 'image/png'
      : typeof m.png !== 'string' || !m.png.startsWith('data:image/png;base64,'))
  )
    throw Error('Invalid layer data.');
}

export function layerMetadata(m) {
  return {
    visible: m.visible,
    locked: m.locked,
    opacity: m.opacity,
    blend: m.blend,
    text: validText(m.text) ? m.text : null,
    ...(validLayerKey(m.layerKey) ? { layerKey: m.layerKey } : {}),
    ...objectMetadata(m),
  };
}
