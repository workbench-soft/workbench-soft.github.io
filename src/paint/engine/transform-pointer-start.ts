import type { TransformSnapshot } from './transform-update-types.js';
import { pickMoveLayer } from './layer-transform.js';
import { createTransformGesture } from './transform-gesture.js';
import type { TransformPoint, TransformSources } from './transform-command-types.js';

type Input = { point: TransformPoint; pointerId: number; corner?: number; rotate: boolean };
type State = { recognizing: boolean; autoSelect: boolean; loading: boolean };

export function beginPointerTransform<S extends TransformSnapshot = TransformSnapshot>(
  input: Input,
  state: State,
  sources: TransformSources,
) {
  if (state.loading) return null;
  if (state.recognizing) {
    sources.say('Wait for object recognition to finish, then drag.');
    return null;
  }
  const selection = sources.selection();
  const pendingSelection = Boolean(selection.selected && selection.bounds && sources.editable());
  const moving = input.corner === undefined && !input.rotate;
  if (pendingSelection && moving) {
    const { x, y, w, h } = selection.bounds!;
    if (input.point.x < x || input.point.x >= x + w || input.point.y < y || input.point.y >= y + h) {
      sources.say('Drag inside the selected object or deselect it first.');
      return null;
    }
  }
  if (moving && !pendingSelection) {
    const hit = pickMoveLayer(
      sources.layers(),
      sources.active().id,
      sources.frame(),
      input.point.x,
      input.point.y,
      state.autoSelect,
    );
    if (!hit) {
      sources.say('Click a visible layer to select it.');
      return null;
    }
    sources.select(hit.id);
  }
  if (!sources.editable()) {
    sources.say('Layer selected. Unlock it to transform.');
    return null;
  }
  const layer = sources.active();
  const bounds = pendingSelection ? selection.bounds : sources.frame() || sources.bounds(layer.canvas);
  if (!bounds) return null;
  return createTransformGesture<S>(layer, bounds, {
    start: input.point,
    pointerId: input.pointerId,
    pendingSelection,
    returnSourceId: sources.returnSource(),
    handle: input.corner ?? -1,
    rotate: input.rotate,
  });
}
