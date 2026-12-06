import type { SharedRole } from './editor-port';

export type EditorStatusError = 'connection' | 'storage' | 'access' | 'conflict' | 'projection' | 'commit';
export type EditorStatusSnapshot = Readonly<{
  projectName: string;
  role: SharedRole;
  connection: 'connecting' | 'connected' | 'offline';
  providerSynced: boolean;
  localReady: boolean;
  pendingOperations: number;
  durable: boolean;
  error: EditorStatusError | null;
}>;
export type EditorStatusActions = { leave: () => unknown; exportProject: () => unknown };
export type EditorStatusLease = {
  update: (patch: Partial<EditorStatusSnapshot>) => void;
  dispose: () => void;
};
export type EditorStatusPort = EditorStatusActions & {
  getSnapshot: () => EditorStatusSnapshot | null;
  subscribe: (listener: () => void) => () => void;
};
