import { SERVER_TEXT } from './machine-run-notices.ts';

/** The Undo and Redo label of each history operation, in the shared English text. */
export const historyLabels = {
  put: SERVER_TEXT.historyPut,
  edit: SERVER_TEXT.historyEdit,
  delete: SERVER_TEXT.historyDelete,
  link: SERVER_TEXT.historyLink,
  unlink: SERVER_TEXT.historyUnlink,
  disconnect: SERVER_TEXT.historyDisconnect,
  'translate-parts': SERVER_TEXT.historyMove,
  'delete-parts': SERVER_TEXT.historyDeleteSelection,
  'insert-fragment': SERVER_TEXT.historyInsert,
  'duplicate-parts': SERVER_TEXT.historyDuplicate,
  'arrange-parts': SERVER_TEXT.historyArrange,
  'save-part-group': SERVER_TEXT.historyGroup,
  'remove-part-group': SERVER_TEXT.historyUngroup,
} as const;
export type HistoryOperation = keyof typeof historyLabels;
