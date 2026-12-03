import { publishRecentRows } from './recent-rows-port.js';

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

export function createRecentList(list, more, close, runAction) {
  let entries = [];
  let limit = pageSize;
  let rendered = [];
  const port = publishRecentRows(list, runAction);
  const same = (a, b) => a.id === b.id && a.name === b.name && a.updated === b.updated;
  function render() {
    const visible = entries.slice(0, limit);
    more.hidden = visible.length >= entries.length;
    if (visible.length === rendered.length && visible.every((entry, i) => same(entry, rendered[i]))) return;
    const active = document.activeElement;
    const focus = list.contains(active) ? active.dataset : null;
    port.update(visible);
    if (!list.hasAttribute('data-paint-react')) renderNativeRows(list, visible, rendered);
    rendered = visible;
    if (focus && !list.contains(document.activeElement)) {
      const buttons = [...list.querySelectorAll('button')];
      const match = buttons.find(
        (button) => button.dataset.project === focus.project && button.dataset.action === focus.action,
      );
      (match || buttons[0] || close).focus();
    }
  }
  return {
    setBusy: port.setBusy,
    update(value) {
      entries = value;
      render();
    },
    reset() {
      limit = pageSize;
    },
    expand() {
      const first = Math.min(limit, entries.length - 1);
      limit += pageSize;
      render();
      list.children[first]?.querySelector('button')?.focus();
    },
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
