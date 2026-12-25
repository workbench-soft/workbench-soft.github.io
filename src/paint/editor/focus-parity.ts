const controls = 'button,input,select,textarea,summary,a[href]';

// Safari doesn't focus a button on a click. A dialog opened from it then had no
// control to give the focus back to, and the next Tab started at the top of the page.
function focusClickedButton(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target.closest('button') : null;
  if (!target || target.disabled || event.detail === 0) return;
  if (target.ownerDocument.activeElement === target.ownerDocument.body) target.focus({ preventScroll: true });
}

// Firefox leaves a focused control where it is when any part of it shows, even 2 px.
function showFocusedControl(event: FocusEvent) {
  const target = event.target;
  if (!(target instanceof HTMLElement) || !target.matches(controls) || !target.matches(':focus-visible')) return;
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

export function initializeFocusParity(document: Document) {
  document.addEventListener('click', focusClickedButton, true);
  document.addEventListener('focusin', showFocusedControl);
}
