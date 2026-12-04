import type { DocumentV2EditKind } from '../collaboration/document-v2-editor-types';
import type { DocumentSnapshot } from './types';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { say } from './tool-settings.js';
import { documentState } from './document-capture.js';
import { restore } from './document-restore.js';
import { refreshHistory } from './project-open.js';
import { renderLayers } from './layer-presentation.js';
import { settleOpacity } from './document-raster.js';
import { activeLayer } from './document-state.js';
import { reconcileSharedTool } from './shared-tool-recovery.js';
import { createSharedDocumentEdits } from '../engine/shared-document-edits.js';

export function allowSharedTool(kind: string, announce = true) {
  if (
    shared.sharedEditor?.active &&
    (shared.sharedHold || (shared.sharedDocumentEdits.committing && !['hand', 'eyedropper'].includes(kind)))
  )
    return false;
  const access = shared.sharedEditor?.access(kind);
  if (access?.allowed === false && announce) say(access.reason || 'This action is unavailable in the shared project.');
  return access?.allowed !== false;
}

export function blockSharedChange() {
  if (!shared.sharedEditor?.active) return false;
  say('This action is not connected to shared editing. Leave the shared project to use it locally.');
  return true;
}

export function beginSharedEdit(kind: DocumentV2EditKind = 'result') {
  if (shared.sharedHold || input.gesture || model.loadingProject || shared.sharedDocumentEdits.committing) return false;
  settleOpacity();
  return shared.sharedDocumentEdits.begin(kind);
}

export function objectRasterEdit() {
  return Boolean(activeLayer().text || surfaces.rasterTransforms.record(activeLayer().canvas));
}

export function initializeSharedAccess() {
  shared.sharedDocumentEdits = createSharedDocumentEdits<DocumentSnapshot>({
    active: () => Boolean(shared.sharedEditor?.active),
    commands: () => shared.sharedEditor?.commands?.document,
    snapshot: documentState,
    cache: surfaces.rasterTransforms,
    restore,
    failed: (error) =>
      say(
        error instanceof Error && error.message
          ? error.message
          : 'The shared result could not be saved. Export a project copy to keep it.',
      ),
    changed: () => {
      reconcileSharedTool();
      refreshHistory();
      renderLayers();
      shared.sharedEditor?.flush();
    },
  });
}
