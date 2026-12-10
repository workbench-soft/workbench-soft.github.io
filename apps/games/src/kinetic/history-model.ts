import type { HistoryHead, HistoryView } from '../shared/machine-history-command.ts';
import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { supportsHistoryEdits } from './revision-sync.ts';
import { runBlocked } from './run-control-state.ts';

export type HistoryAction = 'undo' | 'redo';
type State = Pick<EditorState, 'connected' | 'member' | 'phase' | 'revision' | 'localSend'>;

function localBlockedReason(s: State, status: SaveStatus | undefined, undoId?: string) {
  if (!s.connected || !undoId)
    return 'Local projects use saved revisions. Open Local projects to restore an earlier revision.';
  if (runBlocked(s) || s.phase !== 'edit') return 'Reset the simulation before using undo.';
  return status === 'local-saved' ? '' : 'Wait for the local project to finish saving before using undo.';
}

function blockedReason(s: State, status: SaveStatus | undefined, view?: HistoryView) {
  if (!s.connected) return 'Reconnect to use your saved edit history.';
  if (!s.member) return 'Room membership is required to use edit history.';
  if (s.member.role === 'viewer') return 'View-only members cannot undo or redo edits.';
  if (runBlocked(s)) return 'Wait for the saved simulation action before using edit history.';
  if (s.phase !== 'edit') return 'Reset the simulation before using undo or redo.';
  if (!supportsHistoryEdits(s.revision))
    return 'Undo and redo are unavailable in this room. Reconnect to check support.';
  if (status === 'error') return 'Local edit storage is unavailable. Reload before using history.';
  if (!status || status === 'loading') return 'Opening local edit storage before using history.';
  if (status !== 'saved' && status !== 'conflict' && status !== 'rejected')
    return 'Wait for the pending edit to be confirmed before using history.';
  if (!view || view.actorId !== s.member.participantId) return 'Waiting for your saved edit history.';
  return '';
}

function actionModel(action: HistoryAction, blocked: string, head?: HistoryHead) {
  const name = action === 'undo' ? 'Undo' : 'Redo';
  const label = head ? name + ': ' + head.label : name;
  const reason =
    blocked ||
    (!head
      ? 'Nothing to ' + action + ' in your saved history.'
      : head.canApply
        ? label
        : head.reason === 'limits'
          ? name + ' cannot restore this change within the current scene limits.'
          : name + ' is unavailable because these parts or connections changed.');
  return { enabled: !blocked && !!head?.canApply, id: head?.id, label, reason };
}

export function historyModel(s: State, status?: SaveStatus, view?: HistoryView, deletionUndoId?: string) {
  if (s.localSend) {
    const blocked = localBlockedReason(s, status, deletionUndoId);
    const undo = deletionUndoId ? { id: deletionUndoId, label: 'Delete', canApply: true } : undefined;
    return {
      undo: actionModel('undo', blocked, undo),
      redo: actionModel('redo', 'Use saved revisions in Local projects.'),
      pending: status === 'local-saving',
      status: blocked || 'Undo the latest deletion in this local project.',
      undoCount: Number(!!undo),
      redoCount: 0,
    };
  }
  const ownView = view?.actorId === s.member?.participantId ? view : undefined;
  const blocked = blockedReason(s, status, ownView);
  const undo = actionModel('undo', blocked, ownView?.undo);
  const redo = actionModel('redo', blocked, ownView?.redo);
  const counts = ownView ? `${ownView.undoCount} undo steps · ${ownView.redoCount} redo steps` : 'Your edit history';
  return {
    undo,
    redo,
    pending: status === 'saving' || status === 'waiting',
    status: blocked || counts,
    undoCount: ownView?.undoCount ?? 0,
    redoCount: ownView?.redoCount ?? 0,
  };
}

export type HistoryModel = ReturnType<typeof historyModel>;
