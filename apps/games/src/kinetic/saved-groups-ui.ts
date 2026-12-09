import { h, render } from 'preact';
import { SavedGroups } from '../components/kinetic/SavedGroups.tsx';
import { createSavedGroup, removeSavedGroup } from './saved-group-actions.ts';
import { el } from './dom.ts';
import { prepareSelectionChange } from './group-selection-ui.ts';
import { savedGroupsModel } from './saved-groups-model.ts';
import { inspector } from './inspector.ts';
import { selectGroupMember } from './saved-group-selection.ts';
import { replaceSelection } from './selection-state.ts';
import type { EditorState } from './state.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateSavedGroups(s: EditorState) {
  const host = el('saved-groups-panel');
  if (!host) return;
  const model = savedGroupsModel(s);
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  const focused = host.contains(document.activeElement) ? document.activeElement : null;
  render(
    h(SavedGroups, {
      model,
      onSelect: (id) => {
        prepareSelectionChange(s);
        const group = s.design.groups?.find((item) => item.id === id);
        replaceSelection(s, group?.members ?? []);
        inspector(s);
      },
      onMember: (id) => {
        if (!savedGroupsModel(s).options.some((option) => option.id === id)) return;
        prepareSelectionChange(s);
        selectGroupMember(s, id);
        inspector(s);
      },
      onCreate: (name) => createSavedGroup(s, name),
      onRemove: (id) => removeSavedGroup(s, id),
    }),
    host,
  );
  if (focused && !focused.isConnected) (el('saved-groups-picker') ?? el('part-picker'))?.focus();
}
