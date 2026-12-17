// Generated from src/paint/engine/recent-dialog.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
import { positionRecentDialog } from './recent-dialog-position.js';
export { positionRecentDialog } from './recent-dialog-position.js';
export function attachRecentDialog({ dialog, trigger, close, canDismiss, onShow, subscribe = () => () => {} }) {
  const owner = dialog?.ownerDocument || trigger.ownerDocument;
  const ownerWindow = owner.defaultView;
  const nativeEvents = new AbortController();
  const listen = (type, listener) => dialog?.addEventListener(type, listener, { signal: nativeEvents.signal });
  let view = null;
  let opened = false;
  let pendingOpen = false;
  const isOpen = () => (view ? opened : Boolean(dialog?.open));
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
    if (!view && dialog?.open) positionRecentDialog(dialog, getTrigger());
  }
  function requestClose() {
    if (canDismiss()) dismiss();
  }
  function toggle() {
    if (isOpen()) return requestClose();
    if (!view && !dialog) {
      pendingOpen = true;
      return;
    }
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
  if (close) close.onclick = requestClose;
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
  if (dialog) ownerWindow?.addEventListener('resize', position);
  function publish(target, rows, claim) {
    const register = (show) => {
      if (view || dialog?.open) return false;
      view = show;
      claim();
      syncTrigger();
      ownerWindow?.removeEventListener('resize', position);
      nativeEvents.abort();
      if (close) close.onclick = null;
      close = null;
      dialog = null;
      if (owner) trigger = null;
      if (pendingOpen) queueMicrotask(() => !isOpen() && toggle());
      return true;
    };
    registerPaintPort(target, 'recent-dialog', { register, requestClose, canDismiss, subscribe, rows, getTrigger });
  }
  return { dismiss, isOpen, toggle, subscribeOpen, publish };
}
