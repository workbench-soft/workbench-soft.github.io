export interface Item {
  kind: 'project' | 'feature';
  label: string;
  project: string;
  hay: string;
  el: HTMLElement;
}

// The index reads the rendered panels, so it lists what the page shows.
function* readItems(): Generator<Item> {
  for (const p of document.querySelectorAll<HTMLElement>('.proj')) {
    const project = p.querySelector('h3')!.textContent!;
    const tag = p.querySelector('.tag')!.textContent!;
    yield { kind: 'project', label: project, project, hay: `${project} ${tag}`.toLowerCase(), el: p };
    for (const f of p.querySelectorAll<HTMLElement>('.feat')) {
      const label = f.querySelector('b')!.textContent!;
      const text = f.querySelector('span')!.textContent!;
      yield { kind: 'feature', label, project, hay: `${label} ${project} ${text}`.toLowerCase(), el: f };
    }
  }
}

const items: Item[] = [];
const unread = readItems();
export function* searchItems() {
  yield* items;
  for (let next = unread.next(); !next.done; next = unread.next()) {
    items.push(next.value);
    yield next.value;
  }
}
