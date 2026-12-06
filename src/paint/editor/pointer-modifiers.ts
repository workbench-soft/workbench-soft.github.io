import type { ModifierInput } from './input-types.js';
import type { Point } from './types.js';
import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { view } from './state-view.js';
import { setAltHeld } from './temporary-tools.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { point } from './viewport-navigation.js';
import { directionalPoint } from './pointer-move.js';
import { projectHoverPoint } from '../engine/axis-hover.js';

export function refreshModifierHints() {
  ui.propertyPresentation.setModifiers({
    shift: input.shiftHeld,
    alt: input.altHeld,
    command: input.commandHeld,
    space: input.space,
  });
}

export function syncModifiers(e: ModifierInput) {
  const shiftChanged = input.shiftHeld !== !!e.shiftKey;
  const changed = shiftChanged || input.commandHeld !== !!(e.ctrlKey || e.metaKey);
  input.shiftHeld = !!e.shiftKey;
  if (shiftChanged) input.hoverLock.axis = null;
  input.commandHeld = !!(e.ctrlKey || e.metaKey);
  setAltHeld(!!e.altKey && !e.getModifierState?.('AltGraph'));
  if (changed) refreshModifierHints();
  if (shiftChanged && !input.gesture) refreshCloneIndicators(false);
}

export function hoverPoint() {
  if (input.gesture) return null;
  const p =
    input.clonePointer && input.shiftHeld && !input.space && !input.touches.size && input.tool !== 'hand'
      ? point(input.clonePointer)
      : null;
  return projectHoverPoint(input.hoverLock, p, surfaces.image.width, surfaces.image.height, directionalPoint);
}

export function placeCloneIndicator(el: HTMLElement, p: Point, diameter: number) {
  el.style.left = p.x * view.zoom + 'px';
  el.style.top = p.y * view.zoom + 'px';
  el.style.width = diameter * view.zoom + 'px';
  el.style.height = diameter * view.zoom + 'px';
}

export function initializePointerModifiers() {
  ui.altKey = /Mac|iPhone|iPad/.test(navigator.platform) ? 'Option' : 'Alt';
  ui.cloneButton = document.querySelector<HTMLElement>('[data-tool="clone"]');
  if (ui.cloneButton) {
    ui.cloneButton.title = `Clone stamp (C) · ${ui.altKey} + click or Set anchor`;
    ui.cloneButton.setAttribute('aria-label', ui.cloneButton.title);
  }
  ui.commandKey = ui.altKey === 'Option' ? '⌘ / Ctrl' : 'Ctrl';
}
