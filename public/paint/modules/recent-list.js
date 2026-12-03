import { createRecentRows } from './recent-rows-port.js';
const pageSize = 40;

function action(id, type, name, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.project = id;
  button.dataset.action = type;
  button.setAttribute('aria-label', label + ' ' + name);
  return button;
}

function rowFor({ id, name = 'Recovered artwork', updated }) {
  const row = document.createElement('li');
  const open = action(id, 'open', name, 'Open');
  open.className = 'recent-open';
  const title = document.createElement('strong');
  title.textContent = name;
  const date = document.createElement('small');
  date.textContent = new Date(updated).toLocaleString();
  open.append(title, date);
  const remove = action(id, 'remove', name, 'Remove');
  remove.textContent = 'Remove';
  row.append(open, remove);
  return row;
}

export function createRecentList(list, more, close, runAction, recovery) {
  let entries = [];
  let limit = pageSize;
  let rendered = [];
  let busy = false;
  const port = createRecentRows(runAction, expand, recovery);
  let reactOwned = false;
  const same = (a, b) => a.id === b.id && a.name === b.name && a.updated === b.updated;
  const currentList = () => (reactOwned ? list.ownerDocument.getElementById('recentList') || list : list);
  function render() {
    const visible = entries.slice(0, limit);
    const hasMore = visible.length < entries.length;
    if (!reactOwned) more.hidden = !hasMore;
    if (visible.length === rendered.length && visible.every((entry, i) => same(entry, rendered[i]))) {
      port.setHasMore(hasMore);
      return;
    }
    const before = currentList();
    const active = document.activeElement;
    const focus = before.contains(active) ? active.dataset : null;
    port.update(visible, hasMore);
    if (!reactOwned) renderNativeRows(list, visible, rendered);
    rendered = visible;
    const after = currentList();
    if (focus && !after.contains(document.activeElement)) {
      const buttons = [...after.querySelectorAll('button')];
      const match = buttons.find(
        (button) => button.dataset.project === focus.project && button.dataset.action === focus.action,
      );
      (match || buttons[0] || list.ownerDocument.getElementById('recentClose') || close).focus();
    }
  }
  function expand() {
    if (busy || limit >= entries.length) return;
    const first = limit;
    limit += pageSize;
    render();
    currentList().children[first]?.querySelector('button')?.focus();
  }
  return {
    rows: port.view,
    isReact: () => reactOwned,
    claim: () => {
      reactOwned = true;
    },
    setBusy(value) {
      busy = value;
      port.setBusy(value);
    },
    setMessage: port.setMessage,
    update(value) {
      entries = value;
      render();
    },
    reset() {
      limit = pageSize;
    },
    expand,
  };
}

function renderNativeRows(list, visible, rendered) {
  const same = (a, b) => a.id === b.id && a.name === b.name && a.updated === b.updated;
  const oldRows = new Map(rendered.map((entry, index) => [entry.id, { entry, row: list.children[index] }]));
  const rows = visible.map((entry) => {
    const old = oldRows.get(entry.id);
    return old && same(old.entry, entry) ? old.row : rowFor(entry);
  });
  for (let i = 0; i < rows.length; i++) {
    if (list.children[i] !== rows[i]) list.insertBefore(rows[i], list.children[i] || null);
  }
  while (list.children.length > rows.length) list.lastElementChild.remove();
}
