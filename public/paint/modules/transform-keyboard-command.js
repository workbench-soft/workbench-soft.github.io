// Generated from src/paint/engine/transform-keyboard-command.ts. Do not edit directly.
import { editorKey } from './keyboard-commands.js';
import { keyboardTransform } from './keyboard-transform.js';
import { createTransformGesture } from './transform-gesture.js';
export function transformKeyboardCommand(input, state, sources, ports) {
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
  const gesture = createTransformGesture(layer, bounds, {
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
