import { createRecentList } from './recent-list.js';
import { attachRecentDialog } from './recent-dialog.js';

// Keep storage refresh and action state separate from native dialog positioning.
export function createRecentPanel({
  dialog,
  trigger,
  close,
  list,
  more,
  message,
  recovery,
  load,
  onOpen,
  onRemove,
  onError,
}) {
  let request = 0;
  let entries = [];
  let pending = false;
  const view = createRecentList(list, more, close, runAction, recovery);
  function status(text) {
    view.setMessage(text);
    if (!list.hasAttribute('data-paint-react')) message.textContent = text;
  }
  function busy(value) {
    pending = value;
    view.setBusy(value);
    if (!list.hasAttribute('data-paint-react')) {
      list.setAttribute('aria-busy', String(value));
      for (const button of [more, ...list.querySelectorAll('button')]) {
        button.setAttribute('aria-disabled', String(value));
      }
    }
    if (close.isConnected) close.setAttribute('aria-disabled', String(value));
  }
  async function refresh() {
    const token = ++request;
    try {
      const result = await load();
      if (token !== request) return entries.length;
      entries = result;
      if (popup.isOpen()) {
        view.update(entries);
        if (pending) busy(true);
      }
      if (!pending) status(entries.length ? '' : 'No other recent projects. Open or create a file to get started.');
      return entries.length;
    } catch (error) {
      if (token === request) status('Could not load recent projects. Try opening Recent again.');
      throw error;
    }
  }
  const popup = attachRecentDialog({
    dialog,
    trigger,
    close,
    canDismiss: () => !pending,
    subscribe: view.subscribe,
    onShow: () => {
      view.reset();
      view.update(entries);
      status('Loading recent projects…');
      refresh().catch(onError);
    },
  });
  more.onclick = () => {
    if (!pending) view.expand();
  };
  async function runAction(action, id) {
    if (pending || !popup.isOpen() || !entries.some((entry) => entry.id === id)) return;
    if (action !== 'open' && action !== 'remove') return;
    const removing = action === 'remove';
    busy(true);
    status(removing ? 'Removing project…' : 'Opening project…');
    try {
      const success = await (removing ? onRemove : onOpen)(id);
      if (success && !removing) popup.dismiss();
      else if (success) status('Recent project removed.');
      else status(removing ? 'Removal cancelled.' : 'Project was not opened.');
    } catch (error) {
      status(removing ? 'Could not remove this project. Try again.' : error.message || 'Could not open this project.');
    } finally {
      busy(false);
    }
  }
  list.addEventListener('click', (event) => {
    if (list.hasAttribute('data-paint-react')) return;
    const button = event.target.closest('button[data-project]');
    if (button) void runAction(button.dataset.action, button.dataset.project);
  });
  popup.publish(dialog.ownerDocument);
  return {
    refresh,
    dismiss: popup.dismiss,
    isOpen: popup.isOpen,
    has: (id) => entries.some((entry) => entry.id === id),
  };
}
