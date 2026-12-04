import type { DocumentV2EditorCommands, DocumentV2Ticket } from '../collaboration/document-v2-editor-types';
import type { SharedSourceCache, SharedSourceState } from './shared-source-capture';

export type HeldSharedDocumentEdit<S> = {
  commands: DocumentV2EditorCommands;
  ticket: DocumentV2Ticket;
  before: S;
  committing: boolean;
};
export type SharedDocumentEditPorts<S extends SharedSourceState> = {
  active: () => boolean;
  commands: () => DocumentV2EditorCommands | undefined;
  snapshot: () => S;
  restore: (before: S) => void;
  cache: SharedSourceCache;
  failed: (error: unknown) => void;
  changed: () => void;
};
