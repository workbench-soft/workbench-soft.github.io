import type { HistoryHead, HistoryView } from '../shared/machine-history-command.ts';
import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { supportsHistoryEdits } from './revision-sync.ts';
import { deleteCopy } from './delete-copy.ts';
import { missionResetCopy } from './mission-reset-copy.ts';
import { savedGroupsCopy } from './saved-groups-copy.ts';
import { runBlocked } from './run-control-state.ts';
import { historyCopy } from './history-copy.ts';
import { countText } from './i18n/count-text.ts';
import { knownServerText } from './server-text-copy.ts';

export type HistoryAction = 'undo' | 'redo';
type State = Pick<EditorState, 'connected' | 'member' | 'phase' | 'revision' | 'localSend'>;

function localBlockedReason(s: State, status: SaveStatus | undefined, undoId?: string) {
  const copy = deleteCopy();
  if (!s.connected || !undoId) return copy.revisions;
  if (runBlocked(s) || s.phase !== 'edit') return copy.reset;
  return status === 'local-saved' ? '' : copy.saving;
}

function blockedReason(s: State, status: SaveStatus | undefined, view?: HistoryView) {
  const t = historyCopy();
  if (!s.connected) return t.reconnect;
  if (!s.member) return t.membership;
  if (s.member.role === 'viewer') return t.viewer;
  if (runBlocked(s)) return t.runBlocked;
  if (s.phase !== 'edit') return t.reset;
  if (!supportsHistoryEdits(s.revision)) return t.unsupported;
  if (status === 'error') return t.storageError;
  if (!status || status === 'loading') return t.storageLoading;
  if (status !== 'saved' && status !== 'conflict' && status !== 'rejected') return t.pending;
  if (!view || view.actorId !== s.member.participantId) return t.waiting;
  return '';
}

function actionModel(action: HistoryAction, blocked: string, head?: HistoryHead) {
  const t = historyCopy();
  const undo = action === 'undo';
  const name = undo ? t.undo : t.redo;
  const label = head ? name + ': ' + (knownServerText(head.label) ?? head.label) : name;
  const reason =
    blocked ||
    (!head
      ? undo
        ? t.nothingUndo
        : t.nothingRedo
      : head.canApply
        ? label
        : head.reason === 'limits'
          ? undo
            ? t.limitsUndo
            : t.limitsRedo
          : undo
            ? t.changedUndo
            : t.changedRedo);
  return { enabled: !blocked && !!head?.canApply, id: head?.id, label, reason };
}

export function historyModel(
  s: State,
  status?: SaveStatus,
  view?: HistoryView,
  deletionUndoId?: string,
  resetUndo = false,
) {
  if (s.localSend) {
    const blocked = localBlockedReason(s, status, deletionUndoId);
    const label = resetUndo ? missionResetCopy().label : savedGroupsCopy().delete;
    const undo = deletionUndoId ? { id: deletionUndoId, label, canApply: true } : undefined;
    return {
      undo: actionModel('undo', blocked, undo),
      redo: actionModel('redo', deleteCopy().revisions),
      pending: status === 'local-saving',
      status: blocked || (resetUndo ? missionResetCopy().ready : deleteCopy().ready),
      undoCount: Number(!!undo),
      redoCount: 0,
    };
  }
  const ownView = view?.actorId === s.member?.participantId ? view : undefined;
  const blocked = blockedReason(s, status, ownView);
  const undo = actionModel('undo', blocked, ownView?.undo);
  const redo = actionModel('redo', blocked, ownView?.redo);
  const t = historyCopy();
  const counts = ownView
    ? countText(t.lang, t.undoSteps, ownView.undoCount) + ' · ' + countText(t.lang, t.redoSteps, ownView.redoCount)
    : t.title;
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
