import type { DBSchema, IDBPDatabase, IDBPObjectStore } from 'idb';

// Legacy drafts and the separate recent-list metadata share the existing object store.
export type RecoveryRecord = {
  id: string;
  name?: string;
  updated?: number;
  project?: unknown;
  baseline?: unknown;
  undo?: unknown[];
  redo?: unknown[];
};
export interface RecoverySchema extends DBSchema {
  drafts: { key: string; value: RecoveryRecord; indexes: { updated: number } };
}
export type RecoveryDatabase = IDBPDatabase<RecoverySchema>;
// The editor bundle drops the shortcut methods of idb, such as db.get, so only these are safe to call.
export type EditorRecoveryDatabase = Pick<RecoveryDatabase, 'transaction' | 'close'>;
export type RecoveryMode = 'readonly' | 'readwrite';
export type RecoveryStore<M extends RecoveryMode> = IDBPObjectStore<RecoverySchema, ['drafts'], 'drafts', M>;
export type RecoveryView = {
  claimReact(): void;
  getSnapshot(): { enabled: boolean; canReset: boolean };
  update(patch: Partial<{ enabled: boolean; canReset: boolean }>): void;
  setEnabled(value: boolean): void;
  reset(): void;
  subscribe(listener: () => void): () => void;
};
export type RecentPanel = {
  refresh(): Promise<number>;
  dismiss(): void;
  isOpen(): boolean;
  toggle(): void;
  subscribeOpen(listener: () => void): () => unknown;
  has(id: string): boolean;
};
