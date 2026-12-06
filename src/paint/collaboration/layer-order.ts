import type { SharedLayer } from './layer-metadata';

// Keep v1 numeric ranks and its stable-ID tiebreaker. Usually only the moved
// layer changes. Ties/precision exhaustion normalize at most 32 ranks atomically;
// concurrent ranks still merge per field and sort deterministically by (rank, ID).
export function sharedLayerOrder(layers: readonly SharedLayer[], id: string, targetId: string) {
  const from = layers.findIndex((layer) => layer.id === id);
  const to = layers.findIndex((layer) => layer.id === targetId);
  if (from < 0 || to < 0) throw new Error('Shared layer does not exist.');
  if (from === to) return [];
  const next = layers.slice();
  next.splice(to, 0, next.splice(from, 1)[0]!);
  const previous = next[to - 1]?.order;
  const following = next[to + 1]?.order;
  const order =
    previous === undefined ? following! - 1 : following === undefined ? previous + 1 : previous / 2 + following / 2;
  if (
    Number.isFinite(order) &&
    Math.abs(order) <= Number.MAX_SAFE_INTEGER &&
    (previous === undefined || order > previous) &&
    (following === undefined || order < following)
  )
    return [{ id, order }];
  return next.flatMap((layer, index) => (layer.order === index * 1024 ? [] : [{ id: layer.id, order: index * 1024 }]));
}
