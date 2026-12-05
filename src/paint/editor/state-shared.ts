import type { createSharedEditorBinding } from '../engine/shared-editor-binding.js';
import type { createSharedPresenceSurface } from '../engine/shared-presence-surface.js';
import type { createSharedDocumentEdits } from '../engine/shared-document-edits.js';
import type { DocumentSnapshot, LocalSnapshot } from './types.js';
import type { SharedRoomReplacementPort, SharedReplacementCheckpoint } from '../collaboration/shared-room-replacement';

// Initialized in dependency order by the editor entry point.
class SharedState {
  sharedEditor!: ReturnType<typeof createSharedEditorBinding<LocalSnapshot, DocumentSnapshot>>;
  sharedPresence!: ReturnType<typeof createSharedPresenceSurface>;
  sharedHold!: boolean;
  sharedDocumentEdits!: ReturnType<typeof createSharedDocumentEdits<DocumentSnapshot>>;
  sharedUpscale!: { port: SharedRoomReplacementPort; checkpoint: SharedReplacementCheckpoint } | null;
}

export const shared = new SharedState();
