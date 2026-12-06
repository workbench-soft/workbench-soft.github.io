import type { MachinePhase } from '../shared/machine-phase.ts';
import type { EditorState } from './state.ts';
import { cancelPointers } from './pointer-edit.ts';

export function leaveSceneEditing(s: EditorState, next: MachinePhase) {
  if (s.phase !== 'edit' || next === 'edit') return;
  cancelPointers(s, 'Move cancelled because the simulation left Edit. Reset the simulation before editing.');
  s.firstLink = '';
  if (s.tool === 'link') s.tool = 'select';
}
