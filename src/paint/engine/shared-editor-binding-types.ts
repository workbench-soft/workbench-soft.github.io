import type { SharedCanvasDocument, SharedEditorCommands, SharedProjection } from '../collaboration/editor-port';
import type { CorrectionProjection } from '../collaboration/document-v3-projection';
import type { SharedLayer } from '../collaboration/layer-metadata';

export type SharedEditorBindingPorts<Local, Prepared> = {
  ready?: () => Promise<void>;
  busy: () => boolean;
  canAttach?: () => boolean;
  prepareLocal?: () => Promise<void>;
  prepare: (document: SharedCanvasDocument) => Prepared;
  prepareV3?: (
    projection: CorrectionProjection,
    previous: CorrectionProjection | undefined,
    assertCurrent: () => void,
  ) => Promise<Prepared>;
  loadV3Attachment?: () => Promise<typeof import('./shared-editor-attachment-v3.js').createV3EditorAttachment>;
  capture: () => Local;
  enter: (document: Prepared) => void;
  restore: (local: Local) => void;
  apply: (updates: readonly SharedProjection[]) => void;
  updateLayers?: (layers: readonly SharedLayer[]) => void;
  replaceDocument?: (document: Prepared) => void;
  cancelRestrictedGesture?: (layers: readonly SharedLayer[]) => void;
  cancel: () => void;
  refresh: () => void;
  exportProject: () => void;
};
export type SharedEditorBindingState<Local> = {
  current: { local: Local; commands: SharedEditorCommands } | null;
};
