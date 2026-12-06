import type { DocumentV2EditKind } from '../collaboration/document-v2-editor-types';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { renderDocument, settleOpacity } from './document-raster.js';
import { beginSharedEdit } from './shared-access.js';
import { bindActive, documentState } from './document-capture.js';
import { restore } from './document-restore.js';
import { say } from './tool-settings.js';
import { clearMask } from './selection-state.js';
import { updateGuide } from './tool-palette.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';

export function changeLayers(action: () => void | false, kind: DocumentV2EditKind = 'result', reserved = false) {
  if (input.gesture || model.loadingProject) return false;
  settleOpacity();
  if (shared.sharedDocumentEdits.pending && !reserved) return false;
  if (!shared.sharedDocumentEdits.pending && !beginSharedEdit(kind)) return false;
  if (shared.sharedDocumentEdits.committing || shared.sharedHold) return false;
  const before = documentState();
  try {
    if (action() === false) {
      shared.sharedDocumentEdits.cancel();
      return false;
    }
  } catch (error) {
    restore(before);
    shared.sharedDocumentEdits.cancel();
    say(error instanceof Error && error.message ? error.message : 'The layer could not be changed.');
    return false;
  }
  if (before.activeId !== model.activeId) {
    clearMask();
    input.source = null;
    input.sampling = false;
    updateGuide();
  }
  bindActive();
  remember(before);
  renderDocument();
  renderLayers();
  return true;
}
