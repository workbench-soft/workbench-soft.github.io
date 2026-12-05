export const HISTORY_CAPABILITY = 'undo-redo';
export type HistoryEdit = { t: 'history-undo' | 'history-redo'; id: string };
export type HistoryHead = {
  id: string;
  label: string;
  canApply: boolean;
  reason?: 'changed' | 'limits';
};
export type HistoryView = {
  actorId: string;
  undoCount: number;
  redoCount: number;
  undo?: HistoryHead;
  redo?: HistoryHead;
};

export const isHistoryType = (value: unknown) => value === 'history-undo' || value === 'history-redo';

export function isHistoryEdit(value: unknown): value is HistoryEdit {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const edit = value as HistoryEdit;
  return (
    isHistoryType(edit.t) &&
    typeof edit.id === 'string' &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(edit.id)
  );
}
