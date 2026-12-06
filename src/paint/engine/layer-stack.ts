type LayerIdentity = { id: number };
type ToggleableLayer = LayerIdentity & { visible: boolean; locked: boolean };

export function patchLayer<T extends LayerIdentity>(layers: T[], id: number, patch: Partial<T>) {
  return layers.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export function toggleLayer<T extends ToggleableLayer>(layers: T[], id: number, property: 'visible' | 'locked') {
  return layers.map((item) => (item.id === id ? { ...item, [property]: !item[property] } : item));
}

export function moveLayer<T extends LayerIdentity>(layers: T[], id: number, targetId: number) {
  const from = layers.findIndex((item) => item.id === id);
  const to = layers.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0 || from === to) return null;
  const next = layers.slice();
  const item = next.splice(from, 1)[0]!;
  next.splice(to, 0, item);
  return next;
}

export function insertLayer<T extends LayerIdentity>(layers: T[], activeId: number, item: T) {
  const next = layers.slice();
  next.splice(layers.findIndex((layer) => layer.id === activeId) + 1, 0, item);
  return next;
}

export function deleteLayer<T extends LayerIdentity & { locked: boolean }>(layers: T[], activeId: number) {
  const index = layers.findIndex((item) => item.id === activeId);
  if (layers.length <= 1 || index < 0 || layers[index]!.locked) return null;
  const next = layers.filter((item) => item.id !== activeId);
  return { layers: next, activeId: next[Math.min(index, next.length - 1)]!.id };
}
