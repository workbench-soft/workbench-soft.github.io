import { registerPaintPort } from './paint-port-registry.js';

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
  const owner = dialog.ownerDocument;
  const nativeEvents = new AbortController();
  const listen = (type, listener) => dialog.addEventListener(type, listener, { signal: nativeEvents.signal });
  let view = null;
  let opened = false;
  const isOpen = () => (view ? opened : dialog.open);
  const getTrigger = () => owner?.getElementById('recentFiles') || trigger;
  const listeners = new Set();
  const notifyOpen = () => {
    for (const listener of listeners) listener();
  };
  function subscribeOpen(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
  function syncTrigger() {
    const button = getTrigger();
    if (button.hasAttribute?.('data-paint-react')) return;
    button.setAttribute('aria-expanded', String(isOpen()));
    if (isOpen()) button.setAttribute('aria-controls', 'recoveryPanel');
    else button.removeAttribute('aria-controls');
  }
  const dismiss = () => {
    if (!isOpen()) return;
    if (view) {
      opened = false;
      view(false);
      syncTrigger();
      notifyOpen();
    } else dialog.close();
  };
  function position() {
    if (!view && dialog.open) positionRecentDialog(dialog, getTrigger());
  }
  function requestClose() {
    if (canDismiss()) dismiss();
  }
  function toggle() {
    if (isOpen()) return requestClose();
    if (view) {
      opened = true;
      view(true);
    } else dialog.showModal();
    syncTrigger();
    notifyOpen();
    position();
    onShow();
  }
  trigger.onclick = toggle;
  close.onclick = requestClose;
  listen('cancel', (event) => {
    if (!canDismiss()) event.preventDefault();
  });
  listen('close', () => {
    syncTrigger();
    notifyOpen();
    getTrigger().focus();
  });
  listen('click', (event) => {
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
      syncTrigger();
      window.removeEventListener('resize', position);
      nativeEvents.abort();
      close.onclick = null;
      close = null;
      dialog = null;
      if (owner) trigger = null;
      return true;
    };
    registerPaintPort(target, 'recent-dialog', { register, requestClose, canDismiss, subscribe, rows, getTrigger });
  }
  return { dismiss, isOpen, toggle, subscribeOpen, publish };
}
