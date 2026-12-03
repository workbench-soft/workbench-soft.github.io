export function positionRecentDialog(dialog, trigger) {
  const rect = trigger.getBoundingClientRect();
  const left = Math.max(8, Math.min(rect.left, innerWidth - dialog.offsetWidth - 8));
  const top = Math.max(8, Math.min(rect.bottom + 6, innerHeight - 80));
  dialog.style.left = left + 'px';
  dialog.style.top = top + 'px';
  dialog.style.maxHeight = Math.max(64, innerHeight - top - 8) + 'px';
}

// Native fallback and React/Radix share the same busy guard and actions.
export function attachRecentDialog({ dialog, trigger, close, canDismiss, onShow, subscribe = () => () => {} }) {
  let view = null;
  let opened = false;
  const isOpen = () => (view ? opened : dialog.open);
  const dismiss = () => {
    if (!isOpen()) return;
    if (view) {
      opened = false;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.removeAttribute('aria-controls');
      view(false);
    } else dialog.close();
  };
  function position() {
    if (!view && dialog.open) positionRecentDialog(dialog, trigger);
  }
  function requestClose() {
    if (canDismiss()) dismiss();
  }
  trigger.onclick = () => {
    if (isOpen()) return requestClose();
    if (view) {
      opened = true;
      trigger.setAttribute('aria-controls', 'recoveryPanel');
      view(true);
    } else dialog.showModal();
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

  function publish(target, rows, claim) {
    const register = (show) => {
      if (view || dialog.open) return false;
      view = show;
      claim();
      trigger.removeAttribute('aria-controls');
      window.removeEventListener('resize', position);
      return true;
    };
    target.addEventListener('paint:request-recent-dialog', (event) =>
      event.detail?.({ register, requestClose, canDismiss, subscribe, rows }),
    );
    target.dispatchEvent(new Event('paint:recent-dialog-ready'));
  }
  return { dismiss, isOpen, publish };
}
