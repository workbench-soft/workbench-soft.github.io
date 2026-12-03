import { layerAtPoint } from './layer-transform.js';

// Older Paint versions named automatically extracted layers "... selection".
export function isObjectLayer(layer) {
  return Boolean(layer && (layer.objectLayer ?? / selection$/.test(layer.name || '')));
}

export function objectAtPoint(layers, x, y) {
  const hit = layerAtPoint(layers, x, y);
  return isObjectLayer(hit) ? hit : null;
}

export function sourceForObject(layers, object) {
  if (!isObjectLayer(object)) return null;
  if (object.objectOrigin) {
    const source = layers.find((layer) => layer.objectSourceKey === object.objectOrigin && layer.id !== object.id);
    if (source?.visible) return source;
  }
  const index = layers.findIndex((layer) => layer.id === object.id);
  // Legacy projects have no persisted origin key. Prefer the closest base below.
  for (let i = index - 1; i >= 0; i--) {
    const layer = layers[i];
    if (layer.visible && !isObjectLayer(layer)) return layer;
  }
  return null;
}

export function objectMetadata(layer) {
  const metadata = {};
  if (typeof layer.objectLayer === 'boolean') metadata.objectLayer = layer.objectLayer;
  else if (isObjectLayer(layer)) metadata.objectLayer = true;
  for (const key of ['objectSourceKey', 'objectOrigin']) {
    if (typeof layer[key] === 'string' && layer[key].length <= 128) metadata[key] = layer[key];
  }
  return metadata;
}
