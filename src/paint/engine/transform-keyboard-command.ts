import { editorKey } from './keyboard-commands.js';
import type { TransformSnapshot } from './transform-update-types.js';
import { keyboardTransform } from './keyboard-transform.js';
import { createTransformGesture } from './transform-gesture.js';
import type { TransformGesture, TransformPoint, TransformSources } from './transform-command-types.js';

type Input = { code?: string; key: string; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean };
type State = {
  tool: string;
  canvasTarget: boolean;
  gesture: boolean;
  touching: boolean;
  space: boolean;
  recognizing: boolean;
  loading: boolean;
};
type Ports<S extends TransformSnapshot> = {
  consume(): void;
  run(gesture: TransformGesture<S>, end: TransformPoint): void;
};

export function transformKeyboardCommand<S extends TransformSnapshot = TransformSnapshot>(
  input: Input,
  state: State,
  sources: TransformSources,
  ports: Ports<S>,
) {
  if (
    state.tool !== 'transform' ||
    !state.canvasTarget ||
    state.gesture ||
    state.touching ||
    state.space ||
    state.recognizing
  )
    return false;
  const key = editorKey(input);
  const arrow = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key);
  if (!arrow && key !== '[' && key !== ']') return false;
  ports.consume();
  if (!sources.editable() || state.loading) return true;
  const selection = sources.selection();
  const layer = sources.active();
  const bounds = selection.bounds || sources.frame() || sources.bounds(layer.canvas);
  if (!bounds) return true;
  const command = keyboardTransform(bounds, key, input.shiftKey, input.ctrlKey || input.metaKey);
  const gesture = createTransformGesture<S>(layer, bounds, {
    start: command.start,
    handle: command.handle,
    rotate: command.rotate,
    keyboard: true,
    pendingSelection: Boolean(selection.selected && selection.bounds),
    returnSourceId: sources.returnSource(),
  });
  ports.run(gesture, command.end);
  return true;
}
