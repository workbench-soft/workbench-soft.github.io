import { h, render } from 'preact';
import { PartsGrid } from '../components/kinetic/PartsGrid.tsx';
import type { Kind } from '../shared/machine.ts';
import { el } from './dom.ts';
import { libraryRows } from './library-model.ts';
import type { EditorState } from './state.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateInventory(s: EditorState, onSelect: (kind: Kind) => void) {
  const rows = libraryRows(s.design.parts, s.level);
  const canEdit = s.connected && !s.running && s.member?.role !== 'viewer';
  const key = JSON.stringify([rows, canEdit, s.placement]);
  if (rendered.get(s) === key) return;
  render(h(PartsGrid, { room: s.room, rows, canEdit, selected: s.placement, onSelect }), el('parts-library'));
  rendered.set(s, key);
}
