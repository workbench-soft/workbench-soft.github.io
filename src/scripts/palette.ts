import { optionOf } from './palette-option';
import { searchItems, type Item } from './palette-items';

const dlg = document.querySelector<HTMLDialogElement>('#palette')!;
const q = document.querySelector<HTMLInputElement>('#pal-q')!;
const list = document.querySelector<HTMLUListElement>('#pal-list')!;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let shown: Item[] = [];
let sel = 0;

function render() {
  const terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
  shown = [];
  for (const item of searchItems()) {
    if (terms.every((term) => item.hay.includes(term))) shown.push(item);
    if (shown.length === 40) break;
  }
  sel = 0;
  list.replaceChildren();
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = dlg.dataset.empty!;
    list.append(li);
    q.removeAttribute('aria-activedescendant');
    return;
  }
  shown.forEach((it, i) => {
    const li = optionOf(it, i, dlg.dataset[it.kind]!);
    li.setAttribute('aria-selected', String(i === sel));
    li.addEventListener('click', () => go(it));
    li.addEventListener('pointermove', () => {
      if (sel !== i) select(i);
    });
    list.append(li);
  });
  q.setAttribute('aria-activedescendant', 'pal-opt-0');
}

function select(i: number) {
  if (!shown.length) return;
  sel = Math.max(0, Math.min(i, shown.length - 1));
  [...list.children].forEach((li, n) => li.setAttribute('aria-selected', String(n === sel)));
  // Focus stays in the search field, so this tells a screen reader which option the arrows reached.
  q.setAttribute('aria-activedescendant', `pal-opt-${sel}`);
  list.children[sel]?.scrollIntoView({ block: 'nearest' });
}

function open() {
  q.value = '';
  render();
  dlg.showModal();
  q.focus();
}

function go(it: Item) {
  dlg.close();
  if (it.el.closest('[hidden]')) dispatchEvent(new Event('show-all-projects'));
  const group = it.el.closest<HTMLDetailsElement>('details.group');
  if (group) group.open = true;
  if (it.el.closest('[data-clip]') && it.el.matches('.extra'))
    it.el.closest('.proj')!.querySelector<HTMLButtonElement>('.more')!.click();
  it.el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  // Focus follows the pick, so Tab and a screen reader go on from the result and not from the search button.
  it.el.tabIndex = -1;
  it.el.focus({ preventScroll: true });
  it.el.classList.remove('flash');
  void it.el.offsetWidth;
  it.el.classList.add('flash');
}

q.addEventListener('input', render);
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    select(sel + 1);
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    select(sel - 1);
  }
  if (e.key === 'Enter' && shown[sel]) go(shown[sel]);
});
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) dlg.close();
});
dlg.querySelector('.close')!.addEventListener('click', () => dlg.close());
for (const b of document.querySelectorAll('[data-palette]')) b.addEventListener('click', open);
addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement as HTMLElement | null)?.tagName ?? '');
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
    e.preventDefault();
    if (dlg.open) dlg.close();
    else open();
  }
});
