import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { activeLayer } from './document-state.js';
import { settleOpacity } from './document-raster.js';
import { setPropertyButton } from './properties.js';
import { createUnsavedProjectGuard } from '../engine/unsaved-project-guard.js';
import { context2D } from './dom.js';
import type { Layer, DocumentSnapshot } from './types.js';

export function newLayer(name: string, w = surfaces.image.width, h = surfaces.image.height): Layer {
  return model.layerFactory.create(name, w, h);
}

export function warnBeforeUnload(event: BeforeUnloadEvent) {
  if (!shared.sharedEditor?.active && !recovery.unsavedProject.shouldWarnBeforeUnload()) return;
  event.preventDefault();
  event.returnValue = '';
}

export function refreshDirtyState() {
  if (shared.sharedEditor?.active) {
    document.title = 'Shared project — Paint — Workbench Soft';
    recovery.autosave.cancel();
    window.addEventListener('beforeunload', warnBeforeUnload);
    return;
  }
  const dirty = recovery.hasUnsavedChanges();
  document.title = (dirty ? '* ' : '') + 'Paint — Workbench Soft';
  setPropertyButton('projectSave', { title: dirty ? 'Save unsaved editable project' : 'Save editable project' });
  if (recovery.unsavedProject.needsUnloadListener()) window.addEventListener('beforeunload', warnBeforeUnload);
  else window.removeEventListener('beforeunload', warnBeforeUnload);
  recovery.scheduleRecovery();
}

export function markSaved(revision?: symbol) {
  if (shared.sharedEditor?.active) return;
  recovery.unsavedProject.markSaved(revision);
  refreshDirtyState();
}

export function documentState(): DocumentSnapshot {
  const state = model.documentRevisions.capture(
    model.layers,
    model.activeId,
    surfaces.image.width,
    surfaces.image.height,
  );
  return model.compositionCorrection ? { ...state, compositionCorrection: model.compositionCorrection } : state;
}

export function bindActive() {
  model.ctx = context2D(activeLayer().canvas, { willReadFrequently: true });
}

export function initializeDocumentCapture() {
  recovery.unsavedProject = createUnsavedProjectGuard({
    getRevision: () => model.documentRevisions.revision,
    isOpacityDirty: () => model.opacityTransaction.isDirty(activeLayer()),
    hasOriginal: () => !!recovery.originalState,
    isRecoveryReady: () => recovery.recoveryReady,
    isRecoveryCurrent: () => recovery.recoveryIsCurrent(),
    isRecoveryEnabled: () => recovery.recoveryView.getSnapshot().enabled,
    hasPendingOpacity: () => !!model.opacityTransaction.pending,
    settleOpacity,
    flushRecovery: () => recovery.flushRecovery(true),
    confirm: (message) => confirm(message),
  });
  ({ hasUnsavedChanges: recovery.hasUnsavedChanges, confirmDiscard: recovery.confirmDiscard } =
    recovery.unsavedProject);
}
