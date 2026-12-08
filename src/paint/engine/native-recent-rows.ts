import type { RecentAction, RecentEntry } from '../ui/recent-projects-types.js';

function action(id: string, type: Parameters<RecentAction>[0], name: string, label: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.project = id;
  button.dataset.action = type;
  button.setAttribute('aria-label', label + ' ' + name);
  return button;
}

function rowFor({ id, name = 'Recovered artwork', updated }: RecentEntry) {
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

export function renderNativeRows(list: HTMLElement, visible: RecentEntry[], rendered: RecentEntry[]) {
  const same = (a: RecentEntry, b: RecentEntry) => a.id === b.id && a.name === b.name && a.updated === b.updated;
  const oldRows = new Map(rendered.map((entry, index) => [entry.id, { entry, row: list.children[index] }]));
  const rows = visible.map((entry) => {
    const old = oldRows.get(entry.id);
    return old && same(old.entry, entry) ? old.row : rowFor(entry);
  });
  for (let i = 0; i < rows.length; i++) {
    if (list.children[i] !== rows[i]) list.insertBefore(rows[i], list.children[i] || null);
  }
  while (list.children.length > rows.length) list.lastElementChild!.remove();
}
