import { h, render } from 'preact';
import { SaveStatus } from '../components/kinetic/SaveStatus.tsx';
import type { SaveStatus as Status } from './save-status.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { readQueued, readSaveStatus, rememberQueued, rememberSaveStatus } from './save-status-state.ts';
import { updateHistory } from './history-ui.ts';
import { updateSelectionActions } from './selection-actions-ui.ts';
import { refreshInventory } from './inventory-ui.ts';
import { updatePartActions } from './part-actions-ui.ts';
import { updatePreciseEdit } from './precise-edit.ts';
import { forgetGroupCopies } from './group-action-result.ts';
import { forgetLocalGroupCopies } from './local-group-result.ts';
import { updateTransport } from './transport-ui.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { updateLinkPicker } from './link-picker.ts';
import { updateArrangement } from './arrange-ui.ts';
import { updateSavedGroups } from './saved-groups-ui.ts';
import { updateTutorial } from './tutorial-bridge.ts';

export function showSaveStatus(s: EditorState, status: Status, queued = 0) {
  if (status === 'error') forgetGroupCopies(s);
  if (status.startsWith('local-') && status !== 'local-saving') forgetLocalGroupCopies(s);
  if (readSaveStatus(s) === status && readQueued(s) === queued) return;
  rememberQueued(s, queued);
  render(h(SaveStatus, { status, queued }), el('save-status-panel'));
  rememberSaveStatus(s, status);
  updateHistory(s);
  updateSelectionActions(s);
  updateSavedGroups(s);
  updatePartActions(s);
  updatePreciseEdit(s);
  refreshInventory(s);
  updateArrangement(s);
  updateConnectionControls(s);
  updateLinkPicker(s);
  updateTransport(s);
  updateTutorial(s);
}
