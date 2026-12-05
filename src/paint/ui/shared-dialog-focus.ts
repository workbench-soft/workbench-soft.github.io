import type { FocusEvent } from 'react';

export function revealSharedDialogFocus(event: FocusEvent<HTMLDivElement>) {
  const dialog = event.currentTarget;
  const control = event.target;
  const ElementClass = dialog.ownerDocument.defaultView?.HTMLElement;
  if (!ElementClass || !(control instanceof ElementClass) || control === dialog || !dialog.contains(control)) return;
  const bounds = control.getBoundingClientRect();
  const viewport = dialog.getBoundingClientRect();
  const top = viewport.top + dialog.clientTop + 6;
  const bottom = viewport.top + dialog.clientTop + dialog.clientHeight - 6;
  // Radix wraps keyboard focus with preventScroll; reveal its focus ring in this scroller only.
  const offset = bounds.top < top ? bounds.top - top : bounds.bottom > bottom ? bounds.bottom - bottom : 0;
  if (offset) dialog.scrollTop += offset;
}
