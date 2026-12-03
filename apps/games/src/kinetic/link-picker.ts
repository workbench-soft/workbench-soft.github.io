import { PARTS, type Link } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

function linkLabel(link: Link, selected: string, names: Map<string, string>) {
  const outgoing = link.from === selected;
  const other = names.get(outgoing ? link.to : link.from) ?? 'Missing part';
  if (link.type === 'wire') return (outgoing ? 'Wire to ' : 'Wire from ') + other;
  return (link.type === 'gear' ? 'Gear to ' : link.type === 'belt' ? 'Belt to ' : 'Spring to ') + other;
}

export function updateLinkPicker(s: EditorState) {
  const picker = el<HTMLSelectElement>('connection-picker');
  const links = s.design.links.filter((link) => link.from === s.selected || link.to === s.selected);
  const names = new Map(s.design.parts.map((p, i) => [p.id, i + 1 + '. ' + PARTS[p.kind].name]));
  const options = links.map((link) => [link.id, linkLabel(link, s.selected, names)] as const);
  const key = JSON.stringify(options);
  if (picker.dataset.options !== key) {
    const previous = picker.value;
    picker.dataset.options = key;
    picker.replaceChildren(
      new Option('Choose a connection', ''),
      ...options.map(([id, label]) => new Option(label, id)),
    );
    if (links.some((link) => link.id === previous)) picker.value = previous;
  }
  picker.disabled = !s.connected || s.running || !links.length;
  el<HTMLButtonElement>('unlink-selected').disabled = picker.disabled || !picker.value;
}

export function bindLinkPicker(s: EditorState) {
  const picker = el<HTMLSelectElement>('connection-picker');
  picker.addEventListener('change', () => updateLinkPicker(s));
  el('unlink-selected').addEventListener('click', () => {
    if (!picker.disabled && picker.value) s.send({ t: 'unlink', id: picker.value });
  });
}
