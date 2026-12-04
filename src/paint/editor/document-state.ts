import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { documentState } from './document-capture.js';
import { makeCanvas } from './surfaces.js';
import { $ } from './dom.js';
import { resetOriginal, setRecoveryEnabled } from './recovery-lifecycle.js';
import { createOpacityTransaction } from '../engine/opacity-transaction.js';
import { createDocumentRevisions, createLayerFactory } from '../engine/document-model.js';
import { createRecoveryView } from '../../../public/paint/modules/recovery-view.js';
import { layerBlends } from '../../../public/paint/modules/layer-commands.js';

export function makeProjectId() {
  return globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random();
}

export function activeLayer() {
  const layer = model.layers.find((item) => item.id === model.activeId);
  if (!layer) throw new Error('The active Paint layer is missing.');
  return layer;
}

export function canEdit() {
  return (
    !shared.sharedHold &&
    activeLayer()?.visible &&
    !activeLayer().locked &&
    shared.sharedEditor?.access(input.tool).allowed !== false
  );
}

export function initializeDocumentState() {
  model.layers = [];
  model.activeId = 0;
  model.loadingProject = false;
  shared.sharedHold = false;
  model.opacityTransaction = createOpacityTransaction(documentState);
  model.documentRevisions = createDocumentRevisions();
  model.layerFactory = createLayerFactory(makeCanvas);
  recovery.recoveryId = makeProjectId();
  recovery.projectName = 'Untitled';
  recovery.originalState = null;
  recovery.recoveryReady = false;
  recovery.recoveryView = createRecoveryView(
    $('recoveryEnabled'),
    $('resetOriginal'),
    setRecoveryEnabled,
    resetOriginal,
  );
  recovery.blendModes = new Set(layerBlends.map((option) => option.value));
}
