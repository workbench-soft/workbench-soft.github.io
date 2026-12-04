import { h, render } from 'preact';
import { SelectionPanel } from '../components/kinetic/SelectionPanel.tsx';
import { selectionDetails, selectionOptions } from './selection-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateSelection(s: EditorState, onSelect: (id: string) => void) {
  const options = selectionOptions(s.design.parts);
  const details = selectionDetails(
    s.design.parts.find((part) => part.id === s.selected),
    s.design.links,
  );
  const selected = details ? s.selected : '';
  const key = JSON.stringify([options, selected, details]);
  if (rendered.get(s) === key) return;
  render(h(SelectionPanel, { options, selected, details, onSelect }), el('selection-panel'));
  rendered.set(s, key);
}
