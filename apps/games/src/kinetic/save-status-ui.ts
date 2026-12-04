import { h, render } from 'preact';
import { SaveStatus } from '../components/kinetic/SaveStatus.tsx';
import type { SaveStatus as Status } from './save-status.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { readSaveStatus, rememberSaveStatus } from './save-status-state.ts';
import { updateHistory } from './history-ui.ts';
import { updateSelectionActions } from './selection-actions-ui.ts';

export function showSaveStatus(s: EditorState, status: Status) {
  if (readSaveStatus(s) === status) return;
  render(h(SaveStatus, { status }), el('save-status-panel'));
  rememberSaveStatus(s, status);
  updateHistory(s);
  updateSelectionActions(s);
}
