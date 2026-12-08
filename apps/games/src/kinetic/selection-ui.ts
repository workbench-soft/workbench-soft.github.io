import { h, render } from 'preact';
import { SelectionPanel } from '../components/kinetic/SelectionPanel.tsx';
import { SelectionDetailsPanel } from '../components/kinetic/SelectionDetailsPanel.tsx';
import { selectionDetails, selectionOptions } from './selection-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { groupSelectionModel } from './group-selection-model.ts';
import { groupSelectionActions, prepareSelectionChange } from './group-selection-ui.ts';
import { selectionContextModel } from './selection-context-model.ts';
import { navigateSelectionContext } from './selection-context-ui.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateSelection(s: EditorState, onSelect: (id: string) => void, onGroupChange = () => {}) {
  const options = selectionOptions(s.design.parts);
  const part = s.design.parts.find((item) => item.id === s.selected);
  const details = selectionDetails(part, s.design.links);
  const selected = details ? s.selected : '';
  const group = groupSelectionModel(s);
  const context = selectionContextModel(part, s.design.links, group.count, s.level);
  const key = JSON.stringify([options, selected, details, group, context]);
  if (rendered.get(s) === key) return;
  render(
    h(SelectionPanel, {
      options,
      selected,
      details,
      context,
      onContextAction: (action) => {
        if (context) navigateSelectionContext(s, context, action);
      },
      onSelect: (id) => {
        prepareSelectionChange(s, false);
        onSelect(id);
      },
    }),
    el('selection-panel'),
  );
  render(
    h(SelectionDetailsPanel, { details, group, ...groupSelectionActions(s, onGroupChange) }),
    el('selection-details-panel'),
  );
  rendered.set(s, key);
}
