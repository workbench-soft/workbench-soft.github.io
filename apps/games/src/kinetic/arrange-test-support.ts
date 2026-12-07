import { groupState } from './group-test-support.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { ARRANGE_CAPABILITY } from '../shared/machine-arrange-command.ts';

export function arrangeState() {
  const state = groupState();
  state.tool = 'select';
  Object.assign(state, { room: 'a'.repeat(24) });
  state.revision!.editCapabilities = ['translate-parts', ARRANGE_CAPABILITY];
  rememberSaveStatus(state, 'saved');
  return state;
}
