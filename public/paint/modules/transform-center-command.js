// Generated from src/paint/engine/transform-center-command.ts. Do not edit directly.
import { createTransformGesture } from './transform-gesture.js';
export function centerTransformLayer(state, sources, ports) {
  if (
    state.tool !== 'transform' ||
    state.gesture ||
    state.loading ||
    sources.selection().selected ||
    !sources.editable()
  )
    return false;
  const layer = sources.active();
  const bounds = sources.bounds(layer.canvas);
  if (!bounds) return false;
  const gesture = createTransformGesture(layer, bounds, {
    keyboard: true,
    start: { x: bounds.x, y: bounds.y },
    handle: -1,
    rotate: false,
  });
  ports.run(gesture, { x: (state.width - bounds.w) / 2, y: (state.height - bounds.h) / 2 });
  ports.focus();
  return true;
}
