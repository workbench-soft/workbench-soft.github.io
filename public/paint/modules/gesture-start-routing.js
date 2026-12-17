// Generated from src/paint/engine/gesture-start-routing.ts. Do not edit directly.
export const sourceTool = (tool) => tool === 'clone' || tool === 'healing';
export function gestureStartRoute(state) {
  const { tool } = state;
  if (tool === 'inpaint') return 'inpaint';
  if (state.handle && state.button === 0) return 'resize';
  if (tool === 'fill' || tool === 'eyedropper') return 'point';
  if (tool === 'text') return 'text';
  if (sourceTool(tool) && state.sampling) return 'sample';
  if (tool === 'transform') return 'transform';
  if (tool === 'smart' || tool === 'wand') return tool;
  if (sourceTool(tool) && !state.hasSource) return 'missing-source';
  if (!state.isSelection && !state.canEdit()) return 'locked';
  return 'drawing';
}
export function canStartMaskGesture(mode, corner, bounds, point) {
  if (!corner && mode !== 'move') return true;
  if (!bounds) return false;
  return (
    Boolean(corner) ||
    (point.x >= bounds.x && point.x <= bounds.x + bounds.w && point.y >= bounds.y && point.y <= bounds.y + bounds.h)
  );
}
export function shouldStartPan(tool, space, button, insideStage) {
  return tool === 'hand' || space || button === 1 || !insideStage;
}
