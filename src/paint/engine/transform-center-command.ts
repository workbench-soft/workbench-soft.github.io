import type { TransformSnapshot } from './transform-update-types.js';
import { createTransformGesture } from './transform-gesture.js';
import type { TransformGesture, TransformPoint, TransformSources } from './transform-command-types.js';

type State = { tool: string; gesture: boolean; loading: boolean; width: number; height: number };
type Ports<S extends TransformSnapshot> = {
  run(gesture: TransformGesture<S>, point: TransformPoint): void;
  focus(): void;
};

export function centerTransformLayer<S extends TransformSnapshot = TransformSnapshot>(
  state: State,
  sources: TransformSources,
  ports: Ports<S>,
) {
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
  const gesture = createTransformGesture<S>(layer, bounds, {
    keyboard: true,
    start: { x: bounds.x, y: bounds.y },
    handle: -1,
    rotate: false,
  });
  ports.run(gesture, { x: (state.width - bounds.w) / 2, y: (state.height - bounds.h) / 2 });
  ports.focus();
  return true;
}
