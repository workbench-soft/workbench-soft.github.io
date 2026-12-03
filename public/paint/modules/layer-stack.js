// Generated from src/paint/engine/layer-stack.ts. Do not edit directly.
export function patchLayer(layers, id, patch) {
  return layers.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export function toggleLayer(layers, id, property) {
  return layers.map((item) => (item.id === id ? { ...item, [property]: !item[property] } : item));
}

export function moveLayer(layers, id, targetId) {
  const from = layers.findIndex((item) => item.id === id);
  const to = layers.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0 || from === to) return null;
  const next = layers.slice();
  const item = next.splice(from, 1)[0];
  next.splice(to, 0, item);
  return next;
}

export function insertLayer(layers, activeId, item) {
  const next = layers.slice();
  next.splice(layers.findIndex((layer) => layer.id === activeId) + 1, 0, item);
  return next;
}

export function deleteLayer(layers, activeId) {
  const index = layers.findIndex((item) => item.id === activeId);
  if (layers.length <= 1 || index < 0 || layers[index].locked) return null;
  const next = layers.filter((item) => item.id !== activeId);
  return { layers: next, activeId: next[Math.min(index, next.length - 1)].id };
}
