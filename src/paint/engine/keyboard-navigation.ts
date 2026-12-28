import { editorKey, modifiedKeyboardCommand, keyboardPanDelta } from './keyboard-commands.js';
import type { KeyboardInput, KeyboardPorts, KeyboardTarget } from './keyboard-routing-types.js';

export function routeKeyboardNavigation<E extends KeyboardInput>(
  event: E,
  target: KeyboardTarget,
  ports: KeyboardPorts<E>,
) {
  const key = editorKey(event).toLowerCase();
  if (event.ctrlKey || event.metaKey) {
    const command = modifiedKeyboardCommand(key);
    if (command) {
      event.preventDefault();
      const { gesture, touches } = ports.state();
      if (command === 'selectAll' || command === 'clearMask' || (!gesture && !touches)) ports.commands[command]();
    }
    return;
  }
  if (event.code === 'Space') {
    event.preventDefault();
    ports.setSpace(true);
    return;
  }
  const { gesture, touches, space } = ports.state();
  if (!gesture && !touches && (target.canvas || space) && key.startsWith('arrow')) {
    event.preventDefault();
    const delta = keyboardPanDelta(key, event.shiftKey);
    ports.scroll(delta.x, delta.y);
    return;
  }
  if (key === 'escape') {
    const wasMoving = ports.stopMotion();
    const state = ports.state();
    if (state.gesture || state.touches) {
      ports.commands.cancelNavigation();
      return;
    }
    if (wasMoving) return;
    if (state.floatingInpaint) ports.commands.cancelInpaint();
    ports.commands.clearMask();
    ports.commands.clearSampling();
  } else if (key === 'delete' || key === 'backspace') {
    event.preventDefault();
    ports.commands.deleteSelection();
  } else {
    const tool = ports.shortcuts[key];
    if (tool && !event.altKey && (target.canvas || target.palette)) ports.choose(tool);
  }
}
