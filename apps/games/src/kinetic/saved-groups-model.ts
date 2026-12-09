import { PART_GROUPS_CAPABILITY } from '../shared/machine-part-groups.ts';
import { locked } from '../shared/machine-levels.ts';
import { readSaveStatus } from './save-status-state.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { selectionIds } from './selection-state.ts';
import { supportsVersionedEdits } from './revision-sync.ts';
import { selectionOptions } from './selection-model.ts';
import type { EditorState } from './state.ts';

const ready = new Set(['local-saved', 'local-conflict-saved', 'saved', 'conflict', 'rejected']);

export function savedGroupsModel(s: EditorState) {
  const groups = s.design.groups ?? [];
  const ids = selectionIds(s);
  const selected = new Set(ids);
  const active = groups.find(({ members }) => members.length === ids.length && members.every((id) => selected.has(id)));
  const member = groups.find(({ members }) => members.includes(s.selected));
  const groupedParts = new Set(groups.flatMap(({ members }) => members));
  const canGroup = ids.length >= 2 && ids.every((id) => !locked(id) && !groupedParts.has(id));
  const status = readSaveStatus(s);
  const supported =
    !!s.localSend ||
    (!!s.member?.participantId &&
      supportsVersionedEdits(s.revision) &&
      !!s.revision?.editCapabilities?.includes(PART_GROUPS_CAPABILITY));
  const editable = supported && canEditScene(s) && !!status && ready.has(status);
  const individual = ids.length === 1 ? member : undefined;
  const members = new Set((active ?? individual)?.members);
  const options = members.size ? selectionOptions(s.design.parts).filter(({ id }) => members.has(id)) : [];
  return { groups, ids, active: active?.id ?? '', member: individual?.id, options, canGroup, editable };
}
export type SavedGroupsModel = ReturnType<typeof savedGroupsModel>;
