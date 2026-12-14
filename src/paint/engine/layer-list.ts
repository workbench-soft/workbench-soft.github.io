import type { LayerActions, LayerRowState } from '../ui/layer-types';
type LayerInput = Pick<LayerRowState, 'id' | 'name' | 'visible' | 'locked' | 'canvas'>;
function button(ownerDocument: Document, label: string, action: () => void) {
  return Object.assign(ownerDocument.createElement('button'), { type: 'button', textContent: label, onclick: action });
}

function describe(node: HTMLButtonElement, label: string, pressed: boolean) {
  node.title = label;
  node.setAttribute('aria-label', label);
  node.setAttribute('aria-pressed', String(pressed));
}

export function createLayerList(list: HTMLElement, actions: LayerActions) {
  const ownerDocument = list.ownerDocument;
  const rows = new Map<number, ReturnType<typeof create>>();
  let dragged: number | null = null;
  function create(id: number) {
    const row = ownerDocument.createElement('div');
    row.className = 'layer-row';
    row.setAttribute('role', 'listitem');
    row.draggable = true;
    row.ondragstart = (event) => {
      if (actions.busy() || !event.dataTransfer) return event.preventDefault();
      dragged = id;
      event.dataTransfer.setData('text/plain', String(id));
      event.dataTransfer.effectAllowed = 'move';
    };
    row.ondragend = () => {
      dragged = null;
      delete row.dataset.drop;
    };
    row.ondragover = (event) => {
      if (dragged === null || dragged === id || actions.busy()) return;
      event.preventDefault();
      row.dataset.drop = 'true';
    };
    row.ondragleave = () => delete row.dataset.drop;
    row.ondrop = (event) => {
      if (dragged === null || actions.busy()) return;
      event.preventDefault();
      const from = dragged;
      dragged = null;
      delete row.dataset.drop;
      actions.move(from, id);
    };
    const visibility = button(ownerDocument, '', () => actions.toggle(id, 'visible'));
    const lock = button(ownerDocument, '', () => actions.toggle(id, 'locked'));
    const name = button(ownerDocument, '', () => actions.select(id));
    name.className = 'layer-select';
    name.ondblclick = () => actions.rename(id);
    const thumbnail = ownerDocument.createElement('canvas');
    thumbnail.width = 36;
    thumbnail.height = 30;
    thumbnail.className = 'layer-thumb';
    thumbnail.setAttribute('aria-hidden', 'true');
    const label = ownerDocument.createElement('span');
    name.append(thumbnail, label);
    row.append(visibility, name, lock);
    return { row, visibility, lock, name, thumbnail, label, canvas: null as HTMLCanvasElement | null };
  }
  return function render(layers: readonly LayerInput[], activeId: number, refreshActive = false) {
    const focused = ownerDocument.activeElement;
    const restoreFocus = list.contains(focused);
    const ids = new Set(layers.map((item) => item.id));
    for (const [id, entry] of rows) {
      if (ids.has(id)) continue;
      entry.row.remove();
      rows.delete(id);
    }
    let cursor = list.firstChild;
    for (const item of [...layers].reverse()) {
      const entry = rows.get(item.id) ?? create(item.id);
      rows.set(item.id, entry);
      const { row, visibility, lock, name, thumbnail, label } = entry;
      const active = item.id === activeId;
      row.dataset.active = String(active);
      row.draggable = actions.editable?.() !== false;
      visibility.disabled = lock.disabled = !row.draggable;
      visibility.textContent = item.visible ? '◉' : '○';
      lock.textContent = item.locked ? '🔒' : '🔓';
      describe(visibility, 'Visibility of ' + item.name, item.visible);
      describe(lock, 'Lock ' + item.name, item.locked);
      describe(name, 'Select ' + item.name, active);
      label.textContent = item.name;
      if (entry.canvas !== item.canvas || (active && refreshActive)) {
        const scale = Math.min(36 / item.canvas.width, 30 / item.canvas.height);
        const w = item.canvas.width * scale;
        const h = item.canvas.height * scale;
        const ctx = thumbnail.getContext('2d')!;
        ctx.clearRect(0, 0, 36, 30);
        ctx.drawImage(item.canvas, (36 - w) / 2, (30 - h) / 2, w, h);
        entry.canvas = item.canvas;
      }
      if (row !== cursor) list.insertBefore(row, cursor);
      cursor = row.nextSibling;
    }
    if (restoreFocus && ownerDocument.activeElement !== focused) {
      (list.contains(focused) ? (focused as HTMLElement) : rows.get(activeId)?.name)?.focus({ preventScroll: true });
    }
  };
}
