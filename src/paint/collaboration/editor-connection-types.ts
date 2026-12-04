import type * as Y from 'yjs';
import type { DirtyRegion } from '../engine/dirty-region';
import type { SharedRole } from './editor-port';
import type { EditorStatusSnapshot } from './editor-status-types';
import type { DocumentV2Capability } from './document-v2-editor-types';

// The authenticated service owns the document, access decision, immutable assets
// and durability acknowledgements. This adapter never opens a network provider.
export type SharedEditorConnectionOptions = {
  target: EventTarget;
  doc: Y.Doc;
  role: () => SharedRole;
  readBase: (layerId: string, region: DirtyRegion) => Uint8ClampedArray;
  onError: (error: unknown) => void;
  status?: Partial<EditorStatusSnapshot>;
  statusSource?: {
    getSnapshot: () => Partial<EditorStatusSnapshot>;
    subscribe: (listener: () => void) => () => void;
  };
  documentV2?: DocumentV2Capability;
};
