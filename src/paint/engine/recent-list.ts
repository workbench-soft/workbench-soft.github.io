import { createRecentRows } from './recent-rows-port.js';
import { renderNativeRows } from './native-recent-rows.js';
import type { RecentAction, RecentEntry, RecoveryView } from '../ui/recent-projects-types.js';
const pageSize = 40;

export function createRecentList(
  list: HTMLElement | null,
  more: HTMLButtonElement | null,
  close: HTMLElement | null,
  runAction: RecentAction,
  recovery: RecoveryView,
  owner = list?.ownerDocument,
) {
  let entries: RecentEntry[] = [];
  let limit = pageSize;
  let rendered: RecentEntry[] = [];
  let busy = false;
  const port = createRecentRows(runAction, expand, recovery);
  let reactOwned = !list;
  const same = (a: RecentEntry, b: RecentEntry) => a.id === b.id && a.name === b.name && a.updated === b.updated;
  const currentList = () => (reactOwned ? owner!.getElementById('recentList') : list);
  function render() {
    const visible = entries.slice(0, limit);
    const hasMore = visible.length < entries.length;
    if (!reactOwned) more!.hidden = !hasMore;
    if (visible.length === rendered.length && visible.every((entry, i) => same(entry, rendered[i]))) {
      port.setHasMore(hasMore);
      return;
    }
    const before = currentList();
    const active = document.activeElement as HTMLElement;
    const focus = before?.contains(active) ? active.dataset : null;
    port.update(visible, hasMore);
    if (!reactOwned) renderNativeRows(list!, visible, rendered);
    rendered = visible;
    const after = currentList();
    if (focus && after && !after.contains(document.activeElement)) {
      const buttons = [...after.querySelectorAll('button')];
      const match = buttons.find(
        (button) => button.dataset.project === focus.project && button.dataset.action === focus.action,
      );
      (match || buttons[0] || owner!.getElementById('recentClose') || close)?.focus();
    }
  }
  function expand() {
    if (busy || limit >= entries.length) return;
    const first = limit;
    limit += pageSize;
    render();
    currentList()?.children[first]?.querySelector('button')?.focus();
  }
  return {
    rows: port.view,
    isReact: () => reactOwned,
    claim: () => {
      reactOwned = true;
      list = null;
      more = null;
      close = null;
    },
    setBusy(value: boolean) {
      busy = value;
      port.setBusy(value);
    },
    setMessage: port.setMessage,
    update(value: RecentEntry[]) {
      entries = value;
      render();
    },
    reset() {
      limit = pageSize;
    },
    expand,
  };
}
