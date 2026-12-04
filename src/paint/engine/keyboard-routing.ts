import { historyShortcut } from './history-shortcut.js';
import { isGestureModifier } from './keyboard-commands.js';
import { routeKeyboardNavigation } from './keyboard-navigation.js';
import type { KeyboardInput, KeyboardPorts } from './keyboard-routing-types.js';

export function routeKeyDown<E extends KeyboardInput>(event: E, ports: KeyboardPorts<E>) {
  if (ports.blocked(event) || event.isComposing || event.defaultPrevented) return;
  const key = event.key.toLowerCase();
  const target = ports.target(event);
  if (key === 'alt' && !ports.state().exporting && !target.input) {
    event.preventDefault();
    ports.syncModifiers(event);
    return;
  }
  const state = ports.state();
  if (event.key === 'Shift' && !state.gesture && !state.exporting && !target.input) ports.syncModifiers(event);
  const history = historyShortcut(event, target.editingText);
  if (!ports.state().exporting && history) {
    event.preventDefault();
    ports.commands[history]();
    return;
  }
  if (target.control) return;
  if ((event.ctrlKey || event.metaKey) && key === 's') {
    event.preventDefault();
    if (!ports.state().exporting) ports.commands.export();
    return;
  }
  if (ports.state().exporting) return;
  if (isGestureModifier(event.key)) ports.flushGesture();
  ports.syncModifiers(event);
  ports.refreshDragModifiers(event);
  if (key === 'escape' && ports.state().smartPending) {
    event.preventDefault();
    ports.commands.cancelSmart();
    return;
  }
  const currentTarget = ports.target(event);
  if (currentTarget.control || (currentTarget.spaceControl && event.code === 'Space')) return;
  if (ports.smart(event) || ports.transform(event)) return;
  routeKeyboardNavigation(event, currentTarget, ports);
}

export function routeKeyUp<E extends KeyboardInput>(event: E, ports: KeyboardPorts<E>) {
  if (isGestureModifier(event.key)) ports.flushGesture();
  const state = ports.state();
  if (!ports.target(event).input || state.gesture || state.modifiersHeld) ports.syncModifiers(event);
  ports.refreshDragModifiers(event);
  if (event.code === 'Space') ports.setSpace(false);
}
