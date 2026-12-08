import type { createSharedEditorBinding } from '../engine/shared-editor-binding.js';
import type { createSharedPresenceSurface } from '../engine/shared-presence-surface.js';
import type { createSharedDocumentEdits } from '../engine/shared-document-edits.js';
import type { DocumentSnapshot, LocalSnapshot } from './types.js';
import type { SharedRoomReplacementPort, SharedReplacementCheckpoint } from '../collaboration/shared-room-replacement';

// Initialized in dependency order by the editor entry point.
class SharedState {
  declare sharedEditor: ReturnType<typeof createSharedEditorBinding<LocalSnapshot, DocumentSnapshot>>;
  declare sharedPresence: ReturnType<typeof createSharedPresenceSurface>;
  declare sharedHold: boolean;
  declare sharedDocumentEdits: ReturnType<typeof createSharedDocumentEdits<DocumentSnapshot>>;
  declare sharedUpscale: { port: SharedRoomReplacementPort; checkpoint: SharedReplacementCheckpoint } | null;
}

export const shared = new SharedState();
