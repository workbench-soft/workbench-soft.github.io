import { createRecentList } from './recent-list.js';
import { attachRecentDialog } from './recent-dialog.js';
import { bindNativeRecentPanel } from './native-recent-panel.js';
import type { RecentPanelOptions } from './recent-panel-types.js';
import type { RecentEntry } from '../ui/recent-projects-types.js';
// Keep storage refresh and action state separate from native dialog positioning.
export function createRecentPanel(options: RecentPanelOptions) {
  const { dialog, trigger, close, list, more, message, recovery, load, onOpen, onRemove, onError } = options;
  let request = 0;
  let entries: RecentEntry[] = [];
  let pending = false;
  const view = createRecentList(list, more, close, runAction, recovery, trigger.ownerDocument);
  let native = dialog
    ? bindNativeRecentPanel({ list, more, close, message, runAction, expand: view.expand, canDismiss: () => !pending })
    : null;
  function status(text: string) {
    view.setMessage(text);
    native?.status(text);
  }
  function busy(value: boolean) {
    pending = value;
    view.setBusy(value);
    native?.busy(value);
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
    subscribe: view.rows.subscribe,
    onShow: () => {
      view.reset();
      view.update(entries);
      status('Loading recent projects…');
      refresh().catch(onError);
    },
  });
  async function finishRemoval(id: string) {
    entries = entries.filter((entry) => entry.id !== id);
    view.update(entries);
    busy(true);
    try {
      await refresh();
      status('Recent project removed.');
    } catch {
      status('Project removed, but Recent could not refresh. Open Recent to retry.');
    }
  }
  async function runAction(action: string, id: string) {
    if (pending || !popup.isOpen() || !entries.some((entry) => entry.id === id)) return;
    if (action !== 'open' && action !== 'remove') return;
    const removing = action === 'remove';
    busy(true);
    status(removing ? 'Removing project…' : 'Opening project…');
    try {
      const success = await (removing ? onRemove : onOpen)(id);
      if (success && !removing) popup.dismiss();
      else if (success) await finishRemoval(id);
      else status(removing ? 'Removal cancelled.' : 'Project was not opened.');
    } catch (error) {
      status(
        removing
          ? 'Could not remove this project. Try again.'
          : (error as Error).message || 'Could not open this project.',
      );
    } finally {
      busy(false);
    }
  }
  popup.publish(trigger.ownerDocument, view.rows, () => {
    view.claim();
    native?.dispose();
    native = null;
  });
  return {
    refresh,
    dismiss: popup.dismiss,
    isOpen: popup.isOpen,
    toggle: popup.toggle,
    subscribeOpen: popup.subscribeOpen,
    has: (id: string) => entries.some((entry) => entry.id === id),
  };
}
