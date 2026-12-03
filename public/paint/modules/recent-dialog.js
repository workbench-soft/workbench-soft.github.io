// Native dialog provides focus containment, Escape and an inert editor.
export function attachRecentDialog({ dialog, trigger, close, canDismiss, onShow }) {
  const dismiss = () => {
    if (dialog.open) dialog.close();
  };
  function position() {
    if (!dialog.open) return;
    const rect = trigger.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.left, innerWidth - dialog.offsetWidth - 8));
    const top = Math.max(8, Math.min(rect.bottom + 6, innerHeight - 80));
    dialog.style.left = left + 'px';
    dialog.style.top = top + 'px';
    dialog.style.maxHeight = Math.max(64, innerHeight - top - 8) + 'px';
  }
  function requestClose() {
    if (canDismiss()) dismiss();
  }
  trigger.onclick = () => {
    if (dialog.open) return requestClose();
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    position();
    onShow();
  };
  close.onclick = requestClose;
  dialog.addEventListener('cancel', (event) => {
    if (!canDismiss()) event.preventDefault();
  });
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) requestClose();
  });
  window.addEventListener('resize', position);
  return { dismiss };
}
