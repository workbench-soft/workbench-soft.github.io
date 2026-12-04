import { isCommandId } from '../shared/machine-edit-envelope.ts';
import type { HistoryHead, HistoryView } from '../shared/machine-history-command.ts';
import type { EditorState } from './state.ts';

const views = new WeakMap<EditorState, HistoryView>();
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const count = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 128;

function readHead(value: unknown): HistoryHead | undefined {
  if (!record(value) || !isCommandId(value.id)) return;
  const { id, label, canApply, reason } = value;
  if (typeof label !== 'string' || !label.trim() || label.length > 80 || typeof canApply !== 'boolean') return;
  if (reason !== undefined && reason !== 'changed' && reason !== 'limits') return;
  if (canApply && reason !== undefined) return;
  return { id, label, canApply, ...(reason === undefined ? {} : { reason }) };
}

export function parseHistoryView(value: unknown, actorId?: string): HistoryView | undefined {
  if (!record(value) || !isCommandId(actorId) || value.actorId !== actorId) return;
  if (!count(value.undoCount) || !count(value.redoCount)) return;
  const undo = readHead(value.undo);
  const redo = readHead(value.redo);
  if (value.undoCount > 0 !== !!undo || value.redoCount > 0 !== !!redo) return;
  if ((value.undo !== undefined && !undo) || (value.redo !== undefined && !redo)) return;
  return {
    actorId,
    undoCount: value.undoCount,
    redoCount: value.redoCount,
    ...(undo && { undo }),
    ...(redo && { redo }),
  };
}

export function applyHistoryView(s: EditorState, value: unknown) {
  const view = parseHistoryView(value, s.member?.participantId);
  if (view) views.set(s, view);
  else views.delete(s);
}

export function readHistoryView(s: EditorState) {
  const view = views.get(s);
  return view?.actorId === s.member?.participantId ? view : undefined;
}
