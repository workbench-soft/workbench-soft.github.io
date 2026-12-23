import { inpaint } from './state-inpaint.js';
import { recovery } from './state-recovery.js';
import { surfaces } from './state-surfaces.js';
import { upscale } from './state-upscale.js';
import { modalIsOpen } from './modal-presence.js';
import type { KeyboardTarget } from '../engine/keyboard-routing-types.js';

export function editorDialogIsOpen() {
  return upscale.upscaleDialog.open || recovery.recentPanel.isOpen() || modalIsOpen();
}

export function keyboardBlocked(event: KeyboardEvent) {
  const target = event.target instanceof Node ? event.target : null;
  return (inpaint.aiDialog.open && (!inpaint.aiFloating || inpaint.aiDialog.contains(target))) || editorDialogIsOpen();
}

export function keyboardTarget(event: KeyboardEvent): KeyboardTarget {
  const target = event.target instanceof Element ? event.target : null;
  const input = Boolean(target?.closest('input,textarea,select,[contenteditable]'));
  return {
    input,
    editingText: Boolean(
      target?.closest(
        'textarea,[contenteditable]:not([contenteditable="false"]),input:not([type]),input[type="text"],input[type="search"],input[type="email"],input[type="url"],input[type="tel"],input[type="password"],input[type="number"]',
      ),
    ),
    control: input || Boolean(target?.closest('summary')),
    spaceControl: Boolean(target?.closest('button,a')),
    canvas: target === surfaces.stage,
    palette: Boolean(target?.closest('.tools')),
  };
}
