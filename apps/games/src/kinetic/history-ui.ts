import { h, render } from 'preact';
import { HistoryButtons } from '../components/kinetic/HistoryButtons.tsx';
import { HistoryDetails } from '../components/kinetic/HistoryDetails.tsx';
import { historyModel, type HistoryAction } from './history-model.ts';
import { readHistoryView } from './history-state.ts';
import { readSaveStatus } from './save-status-state.ts';
import { setTool } from './inspector.ts';
import { updateFeedback } from './feedback-ui.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { historyCopy } from './history-copy.ts';
import { localController } from './local-edit-session.ts';
import { updateRoomRecords } from './room-records-ui.ts';

const rendered = new WeakMap<EditorState, string>();
const modelFor = (s: EditorState) =>
  historyModel(
    s,
    readSaveStatus(s),
    readHistoryView(s),
    localController(s)?.deletionUndoId,
    localController(s)?.missionResetUndo,
  );

export function performHistoryAction(s: EditorState, action: HistoryAction, expectedId?: string) {
  const entry = modelFor(s)[action];
  if (expectedId !== undefined && expectedId !== entry.id) {
    updateFeedback('notice', historyCopy().changed);
    return false;
  }
  if (!entry.enabled || !entry.id) {
    updateFeedback('notice', entry.reason);
    return false;
  }
  setTool(s, 'select');
  if (s.localSend) return localController(s)?.undoDeletion(entry.id) ?? false;
  return s.send({ t: action === 'undo' ? 'history-undo' : 'history-redo', id: entry.id });
}

export function updateHistory(s: EditorState) {
  updateRoomRecords(s);
  const model = modelFor(s);
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  const onAction = (action: HistoryAction) => performHistoryAction(s, action, model[action].id ?? '');
  render(h(HistoryButtons, { model, onAction }), el('history-rail'));
  render(h(HistoryDetails, { model, onAction }), el('history-panel'));
  rendered.set(s, key);
}
