import { groupState } from './group-test-support.ts';
import { rememberSaveStatus } from './save-status-state.ts';

export function selectionActionState() {
  const s = groupState();
  Object.assign(s, { room: 'fragment-workshop' });
  s.revision = { rev: 5, editProtocol: 1, editCapabilities: ['edit-fragments', 'group-actions'] };
  rememberSaveStatus(s, 'saved');
  return s;
}
