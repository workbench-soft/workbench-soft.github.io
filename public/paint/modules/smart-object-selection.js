// Generated from src/paint/engine/smart-object-selection.ts. Do not edit directly.
export function selectSmartObject(point, ports) {
  const hit = ports.hit(point);
  if (!hit) {
    const base = ports.source();
    if (base) ports.select(base.id);
    return false;
  }
  ports.clearMask();
  ports.select(hit.id);
  ports.picked(hit.id);
  ports.target({ x: Math.floor(point.x), y: Math.floor(point.y) });
  ports.refreshFrame();
  const moved = ports.move();
  const message = hit.locked
    ? 'Object layer selected. Unlock it to move.'
    : moved
      ? 'Existing object selected. Move active; drag to move it.'
      : 'Existing object selected. Press V or hold Alt and drag.';
  ports.progress(message);
  ports.say(message);
  return true;
}
export function smartReturnSource(state, sourceId) {
  if (state.selected && state.selectionLayer === state.activeId) return state.activeId;
  if (state.pickedLayer === state.activeId || state.returnTool === 'smart' || state.previousTool === 'smart')
    return sourceId();
  return null;
}
