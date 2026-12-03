function action(id, type, name, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.project = id;
  button.dataset.action = type;
  button.setAttribute('aria-label', label + ' ' + name);
  return button;
}

export function renderRecentList(list, entries) {
  const active = document.activeElement;
  const focus = active?.dataset?.project ? { id: active.dataset.project, action: active.dataset.action } : null;
  const rows = entries.map(({ id, name = 'Recovered artwork', updated }) => {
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
  });
  list.replaceChildren(...rows);
  if (focus) {
    const buttons = [...list.querySelectorAll('button')];
    const match = buttons.find(
      (button) => button.dataset.project === focus.id && button.dataset.action === focus.action,
    );
    (match || buttons[0] || list.closest('dialog').querySelector('#recentClose')).focus();
  }
}
