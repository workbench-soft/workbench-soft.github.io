import { REMOVE_PART_GROUP, SAVE_PART_GROUP } from '../shared/machine-part-groups.ts';
import { prepareSelectionChange } from './group-selection-ui.ts';
import { savedGroupsModel } from './saved-groups-model.ts';
import type { EditorState } from './state.ts';

export function createSavedGroup(s: EditorState, name = '') {
  const current = savedGroupsModel(s);
  if (!current.editable || !current.canGroup) return false;
  prepareSelectionChange(s);
  const label = name.trim();
  return s.send({
    t: SAVE_PART_GROUP,
    group: { id: crypto.randomUUID(), members: current.ids, ...(label ? { name: label } : {}) },
  });
}

export function removeSavedGroup(s: EditorState, id: string) {
  const current = savedGroupsModel(s);
  if (!current.editable || (current.active !== id && current.member !== id)) return false;
  prepareSelectionChange(s);
  return s.send({ t: REMOVE_PART_GROUP, id });
}
