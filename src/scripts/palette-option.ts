import type { Item } from './palette-items';

// Builds one row of the search results.
export function optionOf(it: Item, i: number, kindName: string) {
  const li = document.createElement('li');
  li.id = `pal-opt-${i}`;
  li.setAttribute('role', 'option');
  const kind = document.createElement('small');
  kind.textContent = kindName;
  const label = document.createElement('span');
  label.textContent = it.label;
  const project = document.createElement('em');
  project.textContent = it.kind === 'feature' ? it.project : '';
  li.append(kind, label, project);
  return li;
}
