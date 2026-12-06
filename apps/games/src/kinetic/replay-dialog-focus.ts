export function replayDialogKey(event: KeyboardEvent, dialog: HTMLDialogElement) {
  if (event.key !== 'Tab' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const controls = Array.from(
    dialog.querySelectorAll<HTMLElement>('a[href],button,input,select,textarea,[tabindex]'),
  ).filter(
    (node) =>
      node.tabIndex >= 0 &&
      !node.matches(':disabled') &&
      !node.closest('[inert]') &&
      node.getClientRects().length > 0 &&
      getComputedStyle(node).visibility !== 'hidden',
  );
  const current = dialog.ownerDocument.activeElement,
    first = controls[0],
    last = controls.at(-1);
  if (!first || (event.shiftKey ? current === first || !controls.includes(current as HTMLElement) : current === last)) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
    if (!first) dialog.focus();
  }
}
