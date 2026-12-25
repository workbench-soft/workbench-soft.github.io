import type { DocumentV2Edit } from '../collaboration/document-v2-editor-types';
import { createSharedLayerCapture, type SharedSourceCache, type SharedSourceState } from './shared-source-capture.js';

// Existing surfaces are copy-on-write. A changed surface or editable object is
// one immutable result; ordinary brush patches use the separate sparse channel.
export function sharedDocumentDiff(before: SharedSourceState, after: SharedSourceState, cache: SharedSourceCache) {
  if (before.width !== after.width || before.height !== after.height)
    throw new Error('Canvas dimensions require a new shared generation.');
  const capture = createSharedLayerCapture(cache);
  const previous = new Map(before.layers.map((layer) => [layer.layerKey, layer]));
  const current = new Set(after.layers.map((layer) => layer.layerKey));
  const edit: Required<DocumentV2Edit> = { add: [], remove: [], results: [], orders: [] };
  const ranks = after.layers.map((layer) => previous.get(layer.layerKey)?.sharedOrder);
  let normalize = false;
  after.layers.forEach((layer, index) => {
    const original = previous.get(layer.layerKey);
    if (!original) {
      const lower = ranks.slice(0, index).findLast((value) => value !== undefined);
      const upper = ranks.slice(index + 1).find((value) => value !== undefined);
      const order =
        lower === undefined ? (upper ?? 1024) - 1024 : upper === undefined ? lower + 1024 : lower / 2 + upper / 2;
      if (
        !Number.isFinite(order) ||
        Math.abs(order) > Number.MAX_SAFE_INTEGER ||
        (lower !== undefined && order <= lower) ||
        (upper !== undefined && order >= upper)
      )
        normalize = true;
      ranks[index] = order;
      const correction = layer.colorCorrection;
      edit.add.push({ ...capture(layer, order), ...(correction ? { correction } : {}) });
    } else if (
      layer.canvas !== original.canvas ||
      ['text', 'objectLayer', 'objectSourceKey', 'objectOrigin'].some(
        (key) => JSON.stringify(Reflect.get(layer, key)) !== JSON.stringify(Reflect.get(original, key)),
      )
    ) {
      const { pixels, object } = capture(layer, original.sharedOrder ?? index * 1024);
      edit.results.push({
        layerId: layer.layerKey,
        region: { x: 0, y: 0, w: after.width, h: after.height },
        pixels,
        object,
      });
    }
  });
  if (normalize)
    after.layers.forEach((layer, index) => {
      const order = index * 1024;
      const added = edit.add.find((value) => value.id === layer.layerKey);
      if (added) added.order = order;
      else if (previous.get(layer.layerKey)?.sharedOrder !== order) edit.orders.push({ id: layer.layerKey, order });
    });
  for (const layer of before.layers) if (!current.has(layer.layerKey)) edit.remove.push(layer.layerKey);
  return edit;
}
