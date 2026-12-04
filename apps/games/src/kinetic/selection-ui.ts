import { h, render } from 'preact';
import { SelectionPanel } from '../components/kinetic/SelectionPanel.tsx';
import { selectionDetails, selectionOptions } from './selection-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { groupSelectionModel } from './group-selection-model.ts';
import { groupSelectionActions, prepareSelectionChange } from './group-selection-ui.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateSelection(s: EditorState, onSelect: (id: string) => void, onGroupChange = () => {}) {
  const options = selectionOptions(s.design.parts);
  const details = selectionDetails(
    s.design.parts.find((part) => part.id === s.selected),
    s.design.links,
  );
  const selected = details ? s.selected : '';
  const group = groupSelectionModel(s);
  const key = JSON.stringify([options, selected, details, group]);
  if (rendered.get(s) === key) return;
  render(
    h(SelectionPanel, {
      options,
      selected,
      details,
      group,
      ...groupSelectionActions(s, onGroupChange),
      onSelect: (id) => {
        prepareSelectionChange(s, false);
        onSelect(id);
      },
    }),
    el('selection-panel'),
  );
  rendered.set(s, key);
}
