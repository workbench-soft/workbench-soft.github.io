import { createUnsavedProjectGuard } from './modules/unsaved-project-guard.js';
import { dragGeometry, resizeGeometry, shapePoints, snapDirection } from './drawing-core.js';
import {
  openRecoveryDatabase,
  runRecoveryTransaction,
  listRecoveryDrafts,
  writeRecoveryProject,
  deleteRecoveryProject,
} from './modules/recovery-store.js';
import { createProjectEncoder } from './modules/project-encoding.js';
import { createAutosaveController } from './modules/autosave-controller.js';
import { decodeProjectState } from './modules/project-decoding.js';
import { loadProjectHistory } from './modules/project-history-loader.js';
import { openLayeredProject } from './modules/project-opening.js';
import { initializeRecovery } from './modules/recovery-startup.js';
import { changeRecoveryPreference } from './modules/recovery-preference.js';
import { startRecentProject, revertToOriginal, saveLayeredProject } from './modules/project-commands.js';
import { createBlankImage } from './modules/new-image.js';
import { createRecentPanel } from './modules/recent-panel.js';
import { createRecoveryView } from './modules/recovery-view.js';
import { flood } from './modules/flood-fill.js';
import { fillPatch, sampledColor } from './modules/paint-fill.js';
import { runPointTool } from './modules/point-tool.js';
import { planWheelNavigation } from './modules/wheel-navigation.js';
import { upscaleModels, runtimeFiles, modelHeaders, modelLabels } from './modules/model-config.js';
import { createModelStore } from './modules/model-store.js';
import { pixelBounds, createLayerBoundsCache } from './modules/pixel-bounds.js';
import { captureSelectionRaster, previewSelectionResize } from './modules/selection-resize.js';
import { eraseSelectedPixels, invertSelectionPixels } from './modules/selection-lifecycle.js';
import { snapBounds, snapTargets } from './modules/smart-snap.js';
import { resolveTransformSnap } from './modules/transform-snap.js';
import { createAlignmentOverlay } from './modules/alignment-overlay.js';
import { createManualGuides } from './modules/manual-guides.js';
import { validText } from './modules/text-metadata.js';
import { renderTextSurface, editTextLayer } from './modules/text-lifecycle.js';
import { createTextBoundsCache, textFont } from './modules/text-bounds.js';
import { encodeProject } from './modules/project-format.js';
import { copyRasterSurface } from './modules/raster-surface.js';
import {
  createDocumentRevisions,
  createLayerFactory,
  hasLayerRoom,
  countRetainedLayerPixels,
} from './modules/document-model.js';
import { resizeDocumentSurfaces, restoreDocument, resetDocument } from './modules/document-lifecycle.js';
import { createHistory } from './modules/history.js';
import { createOpacityTransaction } from './modules/opacity-transaction.js';
import { trimHistory } from './modules/history-budget.js';
import { objectAtPoint, sourceForObject } from './modules/smart-object-layers.js';
import { updateLayerTransform } from './modules/transform-update.js';
import { transformFramePresentation } from './modules/transform-frame.js';
import { finishLayerTransform } from './modules/transform-lifecycle.js';
import { createRasterTransformCache } from './modules/raster-transform-source.js';
import { beginPointerTransform } from './modules/transform-pointer-start.js';
import { transformKeyboardCommand } from './modules/transform-keyboard-command.js';
import { runImmediateTransform } from './modules/transform-immediate.js';
import { centerTransformLayer } from './modules/transform-center-command.js';
import { toolShortcuts, toolStatus, canvasLabel } from './modules/tool-presentation.js';
import { moveDrawingGesture } from './modules/drawing-movement.js';
import { publishRasterCommits } from './modules/raster-commit-port.js';
import { registerPaintPort, getPaintPort } from './modules/paint-port-registry.js';
import { createSharedEditorBinding } from './modules/shared-editor-binding.js';
import { prepareSharedSurface } from './modules/shared-editor-surface.js';
import { projectSharedLayerMetadata } from './modules/shared-layer-projection.js';
import { createSharedPresenceSurface } from './modules/shared-presence-surface.js';
import { createShareSource } from './modules/share-source.js';
import { captureSharedSource, sharedSourceSummary } from './modules/shared-source-capture.js';
import { createSharedDocumentEdits } from './modules/shared-document-edits.js';
import { sharedMaskedResult } from './modules/shared-masked-result.js';
import { projectRasterLayers } from './modules/raster-projection-surface.js';
import { paintFeatheredSegment } from './modules/brush-feather.js';
import { pressureSegments } from './modules/stroke-pressure.js';
import { beginDrawingGesture } from './modules/drawing-start.js';
import { beginEditorGesture } from './modules/gesture-input-start.js';
import { beginMaskInput } from './modules/mask-input-start.js';
import { drawingSamples, gestureCommitRegion } from './modules/drawing-gesture.js';
import { finishDrawingGesture } from './modules/gesture-finalization.js';
import { completeGesture } from './modules/gesture-completion.js';
import { completeInpaintMask, completeSelectionResize } from './modules/selection-gesture-completion.js';
import {
  beginPointerSession,
  movePointerSession,
  endPointerSession,
  cancelPointerSession,
} from './modules/pointer-session.js';
import { createGestureQueue } from './modules/gesture-queue.js';
import { createTouchTracker, shouldDeferPointerAction } from './modules/pointer-input.js';
import { createTouchNavigation } from './modules/touch-navigation.js';
import { projectHoverPoint, hasPointerOffset } from './modules/axis-hover.js';
import { routePointerMovement } from './modules/pointer-movement.js';
import {
  directionalPoint as projectDirection,
  incrementalDrag,
  initializeDragModifiers as initializeGestureModifiers,
  refreshDragModifiers as refreshGestureModifiers,
} from './modules/gesture-modifiers.js';
import { runInpaint } from './modules/inpaint-workflow.js';
import { compositeSelection, selectionFeatherRadius as normalizeSelectionFeather } from './modules/selection-mask.js';
import {
  beginMaskGesture,
  strokeMask,
  previewMaskStroke,
  previewMaskTransform,
  restoreMask,
  featherMask,
} from './modules/inpaint-mask.js';
import { createInpaintDialogPort } from './modules/inpaint-dialog-port.js';
import { createInpaintFormState, renderNativeInpaintForm } from './modules/inpaint-form-state.js';
import { seamRadius, matchInpaintSeam } from './modules/inpaint-seam.js';
import { runRepairWorker } from './modules/repair-worker.js';
import { upscaleOptionsState } from './modules/upscale-options.js';
import { createSeedAvailability } from './modules/seedvr2-availability.js';
import { createModelInventory } from './modules/model-inventory-controller.js';
import { createModelOperations } from './modules/model-operation.js';
import { downloadModels } from './modules/model-download.js';
import { removeModel, removeRuntime } from './modules/model-removal.js';
import { persistModels } from './modules/model-persistence.js';
import { createUpscaleJobs } from './modules/upscale-job.js';
import { createUpscaleResultExport } from './modules/upscale-result-export.js';
import { applyUpscaleResult } from './modules/upscale-result-apply.js';
import { validExportSize } from './modules/export-image.js';
import { runSeedVR2Upscale } from './modules/seedvr2-upscale.js';
import { runNeuralUpscale } from './modules/neural-upscale.js';
import { routeKeyDown, routeKeyUp } from './modules/keyboard-routing.js';
import { bindFileCommands, updateHistoryButtons } from './modules/file-commands.js';
import { publishFileCommandPort } from './modules/file-command-port.js';
import { publishViewportPort } from './modules/viewport-command-port.js';
import { publishLayerPort } from './modules/layer-command-port.js';
import { publishLayerControls } from './modules/layer-controls-port.js';
import { layerBlends, bindNativeLayerControls } from './modules/layer-commands.js';
import { publishToolPalette } from './modules/tool-palette-port.js';
import { bindToolSettings } from './modules/tool-settings-port.js';
import { initialToolState } from './modules/tool-settings.js';
import { bindAdvancedSettings } from './modules/advanced-settings-port.js';
import { createPropertyActions } from './modules/property-actions-port.js';
import { requestLayerName, normalizeLayerName } from './modules/layer-rename.js';
import { requestEditorForm, canvasForm, textForm } from './modules/editor-forms.js';
import { patchLayer, toggleLayer, moveLayer as reorderLayer, insertLayer, deleteLayer } from './modules/layer-stack.js';
import { canMergeDown, mergeDown, fillSelectionPixels } from './modules/layer-operations.js';
import { extractManualObject } from './modules/selection-move.js';
import { extractSelectionLayer } from './modules/selection-extraction.js';
import { extractSmartObject } from './modules/smart-object-extraction.js';
import { createSmartSelectionSession } from './modules/smart-selection-session.js';
import { selectSmartPoint } from './modules/smart-selection.js';
import { sampleSmartSource, smartMaskSurface } from './modules/smart-selection-raster.js';
import { smartKeyboardTarget } from './modules/smart-keyboard.js';
import { selectSmartObject, smartReturnSource } from './modules/smart-object-selection.js';
import { createLayerList } from './modules/layer-list.js';
import { renderLayersToCanvas } from './modules/layer-compositor.js';
import { createStrokeCompositor } from './modules/stroke-compositor.js';
import { selectionPath, shape } from './modules/drawing-paths.js';
import { renderGesturePreview } from './modules/gesture-preview.js';
import { createCloneStamp } from './modules/clone-stamp.js';
import { createPropertyPresentation } from './modules/property-presentation.js';
import { renderNativePropertyPresentation } from './modules/native-property-presentation.js';
import { createViewportMotion } from './modules/viewport-motion.js';
import { createViewScheduler, createViewChanges } from './modules/view-scheduler.js';
import { constrainViewport, zoomViewport, fitViewportGeometry, imagePoint } from './modules/viewport-geometry.js';
import { createExportController } from './modules/export-controller.js';
import { createUpscaleDialogPort } from './modules/upscale-dialog-port.js';
import { createUpscaleFeedback, renderNativeUpscaleFeedback } from './modules/upscale-feedback.js';
import { createUpscaleSettings, renderNativeUpscaleSettings } from './modules/upscale-settings.js';
import { createUpscaleResultView, renderNativeUpscaleResult } from './modules/upscale-result-view.js';
import { bindNativeUpscaleActions } from './modules/upscale-actions.js';
import {
  createUpscaleModelView,
  renderNativeUpscaleModels,
  modelDownloadFeedback,
} from './modules/upscale-model-view.js';
import { downloadBlob } from './modules/download-blob.js';
import { importImageFile } from './modules/image-import.js';
import { createEditorStatus } from './modules/editor-status.js';
const $ = (id) => document.getElementById(id);
const editorStatus = createEditorStatus((id, message) => {
  $(id).textContent = message;
});
const propertyPresentation = createPropertyPresentation((state, previous) =>
  renderNativePropertyPresentation(document, state, previous),
);
let fileCommandPort, viewportCommandPort, layerControlsPort, toolPalettePort, sharedEditor, sharedPresence;
const propertyActionsPort = createPropertyActions(document);
const advancedSettingsPort = bindAdvancedSettings(document, {
  rulersEnabled: changeRulers,
  guidesEnabled: scheduleView,
  liftFill: refreshSelectionActions,
  inpaintMaskMode: () => refreshCloneIndicators(),
  smartMethod: changeSmartMethod,
});
function advancedValue(id) {
  return advancedSettingsPort.getValue(id);
}
function setAdvancedField(id, patch) {
  advancedSettingsPort.update(id, patch);
}
function setPropertyButton(id, patch) {
  propertyActionsPort.update(id, patch);
}
const image = $('image'),
  displayCtx = image.getContext('2d'),
  overlay = $('overlay'),
  oc = overlay.getContext('2d'),
  stage = $('stage'),
  viewport = $('viewport');
const alignment = createAlignmentOverlay(viewport, stage);
const rasterTransforms = createRasterTransformCache();
const textBounds = createTextBoundsCache();
const retainedBounds = (canvas) => textBounds.get(canvas) || rasterTransforms.bounds(canvas);
const layerBounds = createLayerBoundsCache((canvas) => retainedBounds(canvas) || pixelBounds(canvas));
const manualGuides = createManualGuides(stage, alignment, () => ({
  zoom,
  width: image.width,
  height: image.height,
  visible: advancedValue('guidesEnabled'),
  busy: !!gesture,
}));
const makeCanvas = () => document.createElement('canvas');
const layer = makeCanvas(),
  lc = layer.getContext('2d', { willReadFrequently: true }),
  mask = makeCanvas(),
  mc = mask.getContext('2d'),
  snapshot = makeCanvas(),
  sc = snapshot.getContext('2d'),
  dab = makeCanvas();
let smartRequest = 0;
let smartImageVersion = 0;
let smartPending = false;
let smartKeyboardPoint = null;
let tool = 'brush',
  zoom = 1,
  viewX = 0,
  viewY = 0,
  fitMode = true,
  selected = false,
  selectionBounds = null,
  source = null,
  sampling = false,
  altHeld = false,
  shiftHeld = false,
  commandHeld = false,
  clonePointer = null,
  gesture = null,
  space = false;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const viewportMotion = createViewportMotion({
  request: (callback) => requestAnimationFrame(callback),
  cancel: (frame) => cancelAnimationFrame(frame),
  now: () => performance.now(),
  reduced: () => reducedMotion.matches,
  move: (dx, dy) => {
    const x = viewX,
      y = viewY;
    panTo(x + dx, y + dy, !gesture && !navigation.navigating);
    return { x: viewX - x, y: viewY - y };
  },
});
document.addEventListener('pointerdown', () => viewportMotion.stop(), true);
let lastNonMoveTool = 'brush';
let altReturnTool = null;
let smartSelectionLayer = null;
let smartPickedLayer = null;
const hoverLock = { axis: null };
const touches = createTouchTracker();
const history = createHistory();
const resizeHistory = history.resized;
const navigation = createTouchNavigation(touches);
let viewportWidth = 0;
let viewportHeight = 0;
const viewChanges = createViewChanges();
const viewScheduler = createViewScheduler(requestAnimationFrame, cancelAnimationFrame, paintView);
let wheelMode = 'zoom';
let wheelAxis = null;
let lastWheelAt = -Infinity;
try {
  if (localStorage.getItem('paint-wheel-mode') === 'pan') wheelMode = 'pan';
} catch {
  // The editor also works when browser storage is unavailable.
}
const shapes = new Set(['rect', 'ellipse', 'line', 'arrow']),
  selections = new Set(['rectSelect', 'ellipseSelect', 'lasso']);
let toolSettingsPort;
const toolDefaults = initialToolState();
const toolValue = (id) => toolSettingsPort?.getValue(id) ?? toolDefaults[id];
const value = (id) => Number(toolValue(id)),
  say = (message) => {
    editorStatus.set('status', message);
  };
const maxPixels = 8000000;
const maxLayerPixels = 32000000;
const maxLayers = 32;
let layers = [],
  activeId = 0,
  ctx;
let loadingProject = false;
let sharedHold = false;
const opacityTransaction = createOpacityTransaction(documentState);
const documentRevisions = createDocumentRevisions();
const layerFactory = createLayerFactory(makeCanvas);
const makeProjectId = () => globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random();
let recoveryId = makeProjectId(),
  projectName = 'Untitled',
  originalState = null;
let recoveryDb,
  recoveryReady = false;
const recoveryView = createRecoveryView($('recoveryEnabled'), $('resetOriginal'), setRecoveryEnabled, resetOriginal);
const blendModes = new Set(layerBlends.map((option) => option.value));
const activeLayer = () => layers.find((item) => item.id === activeId);
const canEdit = () =>
  !sharedHold && activeLayer()?.visible && !activeLayer().locked && sharedEditor?.access(tool).allowed !== false;
function allowSharedTool(kind) {
  if (
    sharedEditor?.active &&
    (sharedHold || (sharedDocumentEdits.committing && !['hand', 'eyedropper'].includes(kind)))
  )
    return false;
  const access = sharedEditor?.access(kind);
  if (access?.allowed === false) say(access.reason || 'This action is unavailable in the shared project.');
  return access?.allowed !== false;
}
function blockSharedChange() {
  if (!sharedEditor?.active) return false;
  say('This action is not connected to shared editing. Leave the shared project to use it locally.');
  return true;
}
const sharedDocumentEdits = createSharedDocumentEdits({
  active: () => Boolean(sharedEditor?.active),
  commands: () => sharedEditor?.commands?.document,
  snapshot: documentState,
  cache: rasterTransforms,
  restore,
  failed: (error) => say(error.message || 'The shared result could not be saved. Export a project copy to keep it.'),
  changed: () => {
    refreshHistory();
    renderLayers();
    sharedEditor?.flush();
  },
});
function beginSharedEdit(kind = 'result') {
  if (sharedHold || gesture || loadingProject || sharedDocumentEdits.committing) return false;
  settleOpacity();
  return sharedDocumentEdits.begin(kind);
}
function objectRasterEdit() {
  return Boolean(activeLayer().text || rasterTransforms.record(activeLayer().canvas));
}
function sharedLayerAccess(preview = false) {
  if (!sharedEditor?.active) return { allowed: true, reason: null };
  const commands = sharedEditor.commands.layers;
  if (preview && commands && opacityTransaction.pending && sharedEditor.access('brush').allowed)
    return { allowed: true, reason: null };
  return commands?.access() ?? { allowed: false, reason: 'Shared layer controls are unavailable.' };
}
function changeSharedLayer(action) {
  if (!sharedEditor?.active) return false;
  if (gesture || loadingProject || sharedHold) return true;
  settleOpacity();
  const access = sharedLayerAccess();
  if (!access.allowed) say(access.reason);
  else {
    try {
      action(sharedEditor.commands.layers);
    } catch (error) {
      say(error.message || 'The shared layer could not be changed.');
    }
  }
  return true;
}
function discardSharedOpacity() {
  const previous = opacityTransaction.pending?.layers.find((item) => item.id === activeId);
  opacityTransaction.reset();
  if (previous) {
    replaceActive({ opacity: previous.opacity });
    renderDocument();
  }
}
function newLayer(name, w = image.width, h = image.height) {
  return layerFactory.create(name, w, h);
}
const unsavedProject = createUnsavedProjectGuard({
  getRevision: () => documentRevisions.revision,
  isOpacityDirty: () => opacityTransaction.isDirty(activeLayer()),
  hasOriginal: () => !!originalState,
  isRecoveryReady: () => recoveryReady,
  isRecoveryCurrent: () => recoveryIsCurrent(),
  isRecoveryEnabled: () => recoveryView.getSnapshot().enabled,
  hasPendingOpacity: () => !!opacityTransaction.pending,
  settleOpacity,
  flushRecovery: () => flushRecovery(true),
  confirm: (message) => confirm(message),
});
const { hasUnsavedChanges, confirmDiscard } = unsavedProject;
function warnBeforeUnload(event) {
  if (!sharedEditor?.active && !unsavedProject.shouldWarnBeforeUnload()) return;
  event.preventDefault();
  event.returnValue = '';
}
function refreshDirtyState() {
  if (sharedEditor?.active) {
    document.title = 'Shared project — Paint — Workbench Soft';
    autosave.cancel();
    window.addEventListener('beforeunload', warnBeforeUnload);
    return;
  }
  const dirty = hasUnsavedChanges();
  document.title = (dirty ? '* ' : '') + 'Paint — Workbench Soft';
  setPropertyButton('projectSave', { title: dirty ? 'Save unsaved editable project' : 'Save editable project' });
  if (unsavedProject.needsUnloadListener()) window.addEventListener('beforeunload', warnBeforeUnload);
  else window.removeEventListener('beforeunload', warnBeforeUnload);
  scheduleRecovery();
}
function markSaved() {
  if (sharedEditor?.active) return;
  unsavedProject.markSaved();
  refreshDirtyState();
}
function documentState() {
  return documentRevisions.capture(layers, activeId, image.width, image.height);
}
function bindActive() {
  ctx = activeLayer().canvas.getContext('2d', { willReadFrequently: true });
}
function renderDocument(region = null) {
  smartImageVersion++;
  if (smartPending) finishSmart('Image changed. Select an object again.');
  renderLayersToCanvas(displayCtx, image, layers, region);
}
function replaceActive(patch) {
  layers = patchLayer(layers, activeId, patch);
  bindActive();
}
// Copy on write: undo snapshots share unchanged layer canvases.
function prepareEdit() {
  const before = documentState();
  const { canvas } = copyRasterSurface(makeCanvas, activeLayer().canvas, image.width, image.height, true);
  replaceActive({ canvas });
  return before;
}
function layerRoom() {
  if (
    !hasLayerRoom(layers.length, image.width, image.height, maxLayers, maxLayerPixels) ||
    countRetainedLayerPixels(layers, rasterTransforms.retained) + image.width * image.height > maxLayerPixels
  ) {
    say('Layer limit reached for this canvas size.');
    return false;
  }
  return true;
}
function settleOpacity() {
  const result = opacityTransaction.settle(activeLayer());
  if (!result) return;
  if (sharedEditor?.active) {
    const item = activeLayer();
    const opacity = item.opacity;
    const previous = result.before.layers.find((layer) => layer.id === item.id);
    if (previous) replaceActive({ opacity: previous.opacity });
    sharedEditor.flush();
    if (result.changed) changeSharedLayer((commands) => commands.update(item.layerKey, { opacity }));
    renderDocument();
    renderLayers();
    refreshDirtyState();
    sharedEditor.flush();
    return;
  }
  if (result.changed) remember(result.before);
  else refreshDirtyState();
}
function changeLayers(action, kind = 'result', reserved = false) {
  if (gesture || loadingProject) return;
  settleOpacity();
  if (sharedDocumentEdits.pending && !reserved) return;
  if (!sharedDocumentEdits.pending && !beginSharedEdit(kind)) return;
  if (sharedDocumentEdits.committing || sharedHold) return;
  const before = documentState();
  try {
    if (action() === false) {
      sharedDocumentEdits.cancel();
      return;
    }
  } catch (error) {
    restore(before);
    sharedDocumentEdits.cancel();
    say(error.message || 'The layer could not be changed.');
    return;
  }
  if (before.activeId !== activeId) {
    clearMask();
    source = null;
    sampling = false;
    updateGuide();
  }
  bindActive();
  remember(before);
  renderDocument();
  renderLayers();
}
function selectLayer(id) {
  if (gesture || loadingProject || sharedHold || sharedDocumentEdits.pending || !layers.some((item) => item.id === id))
    return;
  settleOpacity();
  if (activeId === id) return;
  smartPickedLayer = null;
  if (selected) clearMask();
  smartRequest++;
  if (smartPending) finishSmart('Layer changed. Select an object again.');
  activeId = id;
  bindActive();
  refreshDirtyState();
  source = null;
  sampling = false;
  updateGuide();
  renderLayers();
}
function moveLayer(id, targetId) {
  const item = layers.find((layer) => layer.id === id);
  const target = layers.find((layer) => layer.id === targetId);
  if (
    changeSharedLayer((commands) => {
      if (item && target) commands.move(item.layerKey, target.layerKey);
    })
  )
    return;
  changeLayers(() => {
    const next = reorderLayer(layers, id, targetId);
    if (!next) return false;
    layers = next;
  });
}
function renameLayer() {
  if (gesture || loadingProject) return;
  if (!sharedLayerAccess(true).allowed) return say(sharedLayerAccess(true).reason);
  const layer = activeLayer();
  const generation = documentRevisions.generation;
  requestLayerName(document, layer.name, (value) => {
    const name = normalizeLayerName(value);
    if (!name || generation !== documentRevisions.generation) return;
    if (changeSharedLayer((commands) => commands.update(layer.layerKey, { name }))) return;
    changeLayers(() => {
      const current = layers.find((item) => item.id === layer.id);
      if (!current || current.name === name) return false;
      layers = patchLayer(layers, layer.id, { name });
    });
  });
}
const layerActions = {
  busy: () => Boolean(gesture || loadingProject || !sharedLayerAccess(true).allowed),
  editable: () => sharedLayerAccess(true).allowed,
  select: selectLayer,
  move: moveLayer,
  rename: (id) => {
    if (gesture || loadingProject) return;
    selectLayer(id);
    renameLayer();
  },
  toggle: (id, property) => {
    if (property !== 'visible' && property !== 'locked') return;
    if (
      changeSharedLayer((commands) => {
        const item = layers.find((layer) => layer.id === id);
        if (item) commands.update(item.layerKey, { [property]: !item[property] });
      })
    )
      return;
    changeLayers(() => {
      layers = toggleLayer(layers, id, property);
    });
  },
};
let renderLayerList = createLayerList($('layerList'), layerActions);
const layerPort = publishLayerPort(document, layerActions, () => {
  renderLayerList = null;
});
function layerControlState() {
  const item = activeLayer();
  const editable = sharedLayerAccess(true).allowed;
  const add = !sharedHold && sharedDocumentEdits.access('add').allowed;
  const result = !sharedHold && sharedDocumentEdits.access('result').allowed;
  const remove = !sharedHold && sharedDocumentEdits.access('delete').allowed;
  return {
    blend: item.blend,
    opacity: Math.round(item.opacity * 100),
    canEditProperties: editable,
    canAdd: add,
    canDuplicate: add,
    canRename: editable,
    canDelete: remove && layers.length > 1 && !item.locked,
    canMerge: result && canMergeDown(layers, activeId, retainedBounds),
    canMoveUp: editable && layers.at(-1).id !== activeId,
    canMoveDown: editable && layers[0].id !== activeId,
  };
}
function refreshLayerControls() {
  const state = layerControlState();
  layerControlsPort?.update(state);
  if (layerControlsPort?.isReactOwned()) return;
  $('layerBlend').value = state.blend;
  $('layerOpacity').value = state.opacity;
  $('layerOpacityValue').textContent = state.opacity + '%';
  $('layerBlend').disabled = !state.canEditProperties;
  $('layerOpacity').disabled = !state.canEditProperties;
  $('layerAdd').disabled = !state.canAdd;
  $('layerDuplicate').disabled = !state.canDuplicate;
  $('layerRename').disabled = !state.canRename;
  $('layerDelete').disabled = !state.canDelete;
  $('layerMerge').disabled = !state.canMerge;
  $('layerUp').disabled = !state.canMoveUp;
  $('layerDown').disabled = !state.canMoveDown;
}
function renderLayers(refreshActive = false) {
  if (refreshActive) layerBounds.invalidate(activeLayer().canvas);
  renderLayerList?.(layers, activeId, refreshActive);
  layerPort.update(layers, activeId, refreshActive, sharedLayerAccess(true).allowed);
  const item = activeLayer();
  refreshLayerControls();
  setPropertyButton('editText', { disabled: !item.text || !canEdit() });
  if (tool === 'transform') {
    transformBounds = selectionBounds || layerBounds.get(item.canvas);
    renderOverlay();
  } else if (tool === 'smart') refreshTransformFrame();
  refreshSelectionActions();
}
function addLayer(canvas, name, original = null) {
  changeLayers(() => {
    if (!layerRoom()) return false;
    const item = newLayer(name || layerFactory.nextName);
    if (canvas) item.canvas.getContext('2d').drawImage(canvas, 0, 0);
    if (original) rasterTransforms.restore(item.canvas, original);
    layers = insertLayer(layers, activeId, item);
    activeId = item.id;
  }, 'add');
}
const layerControlCommands = {
  layerAdd: () => addLayer(),
  layerDuplicate: () =>
    changeLayers(() => {
      if (!layerRoom()) return false;
      const original = activeLayer();
      const item = layerFactory.duplicate(original);
      layers = insertLayer(layers, activeId, item);
      activeId = item.id;
    }, 'add'),
  layerRename: renameLayer,
  layerMerge: () =>
    changeLayers(() => {
      const merged = mergeDown(layers, activeId, makeCanvas, retainedBounds);
      if (!merged) return false;
      layers = merged.layers;
      activeId = merged.activeId;
      if (sharedEditor?.active) replaceActive({ layerKey: crypto.randomUUID().replaceAll('-', '') });
      say('Layers merged. Undo restores both original layers.');
    }),
  layerDelete: () =>
    changeLayers(() => {
      const next = deleteLayer(layers, activeId);
      if (!next) return false;
      layers = next.layers;
      activeId = next.activeId;
    }, 'delete'),
  layerUp: () => moveLayer(activeId, layers[layers.findIndex((l) => l.id === activeId) + 1]?.id),
  layerDown: () => moveLayer(activeId, layers[layers.findIndex((l) => l.id === activeId) - 1]?.id),
};
function setLayerBlend(blend) {
  if (!blendModes.has(blend)) return;
  if (changeSharedLayer((commands) => commands.update(activeLayer().layerKey, { blend }))) return;
  changeLayers(() => replaceActive({ blend }));
}
function setLayerOpacity(percent) {
  if (gesture || loadingProject || sharedHold || !Number.isFinite(percent)) return;
  const access = sharedLayerAccess(true);
  if (!access.allowed) return say(access.reason);
  opacityTransaction.begin();
  replaceActive({ opacity: Math.max(0, Math.min(100, percent)) / 100 });
  refreshLayerControls();
  renderDocument();
  refreshDirtyState();
}
const layerControls = {
  actions: layerControlCommands,
  setBlend: setLayerBlend,
  setOpacity: setLayerOpacity,
  commitOpacity: settleOpacity,
  openLayerFile: (file) => openFile(file, true),
  openProjectFile: (file) => openProject(file),
  blends: layerBlends,
};
const releaseNativeLayerControls = bindNativeLayerControls($, layerControls);
function saveProject() {
  return saveLayeredProject({
    busy: () => Boolean(gesture || loadingProject),
    settleOpacity,
    encode: () => encodeProject(image.width, image.height, layers, activeId, rasterTransforms),
    download: (contents) => downloadBlob(new Blob([contents], { type: 'application/json' }), 'artwork.paint.json'),
    markSaved,
    say,
  });
}
// Local projects keep their original, current state and bounded undo/redo history.
function recoveryRequest(mode, action) {
  return runRecoveryTransaction(recoveryDb, mode, action);
}
function recoveryStatus(message) {
  editorStatus.set('recoveryStatus', message);
}
function recoveryError() {
  recoveryStatus('Local autosave failed. Save a project file to keep your work.');
}
const recentPanel = createRecentPanel({
  dialog: $('recoveryPanel'),
  trigger: $('recentFiles'),
  close: $('recentClose'),
  list: $('recentList'),
  more: $('recentMore'),
  message: $('recentMessage'),
  recovery: recoveryView,
  load: () => (recoveryReady ? listRecoveryDrafts(recoveryDb, recoveryId) : []),
  onOpen: (id) => openProject(null, id),
  onRemove: async (id) => {
    if (!confirm('Permanently remove this local project and its edit history?')) return false;
    await autosave.enqueue(() => recoveryRequest('readwrite', (store) => deleteRecoveryProject(store, id)));
    await refreshRecoveryDrafts();
    recoveryStatus('Recent project removed.');
    return true;
  },
  onError: recoveryError,
});
const refreshRecoveryDrafts = recentPanel.refresh;
const autosave = createAutosaveController({
  read: () => ({
    id: recoveryId,
    name: projectName,
    original: originalState,
    generation: documentRevisions.generation,
    revision: documentRevisions.revision,
    activeId,
    past: history.past,
    next: history.next,
    enabled: recoveryView.getSnapshot().enabled && !sharedEditor?.active,
    ready: recoveryReady,
    gesture,
    loading: loadingProject,
    opacityEdit: opacityTransaction.pending,
  }),
  snapshot: documentState,
  encode: createProjectEncoder(resizeHistory, rasterTransforms),
  write: (record) => recoveryRequest('readwrite', (store) => writeRecoveryProject(store, record)),
  onStatus: recoveryStatus,
  onError: recoveryError,
  onCheckpoint: () => {
    try {
      sessionStorage.setItem('paint-recent-project', recoveryId);
    } catch {
      // Recent files are still available without session storage.
    }
  },
  onCommit: () => {
    if (autosave.current() && !opacityTransaction.pending) window.removeEventListener('beforeunload', warnBeforeUnload);
  },
});
const recoveryIsCurrent = autosave.current;
const scheduleRecovery = autosave.schedule;
const flushRecovery = autosave.flush;
function startRecent(name) {
  startRecentProject(name, {
    setName(name) {
      projectName = name;
    },
    snapshot: documentState,
    setOriginal(state) {
      originalState = state;
    },
    resetAutosave: autosave.reset,
    enableReset: () => recoveryView.update({ canReset: true }),
    refreshDirtyState,
  });
}
async function initRecovery() {
  return initializeRecovery({
    preference: () => localStorage.getItem('paint-local-recovery'),
    setEnabled: (enabled) => recoveryView.update({ enabled }),
    openDatabase: openRecoveryDatabase,
    setDatabase(database) {
      recoveryDb = database;
    },
    setReady(ready) {
      recoveryReady = ready;
    },
    refreshRecent: refreshRecoveryDrafts,
    previousId: () => sessionStorage.getItem('paint-recent-project'),
    state: () => ({
      hasOriginal: Boolean(originalState),
      busy: Boolean(gesture || loadingProject || sharedEditor?.active),
    }),
    hasRecent: recentPanel.has,
    openRecent: (id) => openProject(null, id),
    status: recoveryStatus,
    schedule: scheduleRecovery,
    error: recoveryError,
  });
}
function setRecoveryEnabled(enabled) {
  if (blockSharedChange()) return;
  changeRecoveryPreference(enabled, {
    update: (enabled) => recoveryView.update({ enabled }),
    persist: (value) => localStorage.setItem('paint-local-recovery', value),
    current: recoveryIsCurrent,
    projectName: () => projectName,
    status: recoveryStatus,
    schedule: scheduleRecovery,
    cancel: autosave.cancel,
  });
}
function resetOriginal() {
  if (blockSharedChange()) return;
  revertToOriginal({
    original: () => originalState,
    busy: () => Boolean(gesture || loadingProject),
    settleOpacity,
    confirm: (message) => confirm(message),
    snapshot: documentState,
    restore,
    clearMask,
    remember,
    dismissRecent: recentPanel.dismiss,
    say,
    flushRecovery,
  });
}
function decodeRecoveryState(project, draftId, pixels) {
  return decodeProjectState(project, draftId, pixels, {
    maxPixels,
    maxLayers,
    maxLayerPixels,
    blendModes,
    newLayer,
    resizeHistory,
    rasterTransforms,
  });
}
async function openProject(file, draftId = null) {
  if (blockSharedChange()) return;
  return openLayeredProject(file, draftId, {
    busy: () => Boolean(gesture || loadingProject),
    setLoading(loading) {
      loadingProject = loading;
    },
    load: (file, id) =>
      loadProjectHistory(file, id, {
        readDraft: (id) => recoveryRequest('readonly', (store) => store.get(id)),
        decode: decodeRecoveryState,
      }),
    confirmDiscard,
    reset: resetCanvas,
    restore,
    setBaseline(state) {
      originalState = state;
    },
    replaceHistory: history.replace,
    setName(name) {
      projectName = name;
    },
    setDraftId(id) {
      recoveryId = id;
    },
    checkpoint: autosave.mark,
    status: recoveryStatus,
    enableReset: () => recoveryView.update({ canReset: true }),
    markSaved,
    refreshHistory,
    refreshRecent: refreshRecoveryDrafts,
    recentOpen: recentPanel.isOpen,
    say,
    scheduleRecovery,
  });
}
function refreshHistory() {
  const canUndo = sharedEditor?.active ? sharedEditor.commands.canUndo() : history.canUndo;
  const canRedo = sharedEditor?.active ? sharedEditor.commands.canRedo() : history.canRedo;
  fileCommandPort?.setHistory(canUndo, canRedo);
  if (!fileCommandPort?.isReactOwned()) updateHistoryButtons($('undo'), $('redo'), canUndo, canRedo);
}
function capture() {
  return ctx.getImageData(0, 0, image.width, image.height);
}
function remember(before, edit) {
  if (sharedEditor?.active) {
    sharedDocumentEdits.finish(before, edit);
    documentRevisions.advance();
    return;
  }
  if (!originalState) {
    originalState = before;
    recoveryView.update({ canReset: true });
  }
  documentRevisions.advance();
  history.remember(before, (states) => trimHistory(states, layers, undefined, undefined, rasterTransforms.retained));
  refreshHistory();
  refreshDirtyState();
}
function resetCanvas(w, h) {
  resetDocument(w, h, {
    resetRecovery() {
      autosave.reset();
      recoveryId = makeProjectId();
      originalState = null;
      projectName = 'Untitled';
      recoveryView.update({ canReset: false });
    },
    resetRevision: documentRevisions.reset,
    resize: resizeSurfaces,
    resetOpacity: opacityTransaction.reset,
    createBackground() {
      layers = [newLayer('Background')];
      activeId = layers[0].id;
      bindActive();
    },
    clearSelection: clearSelectionState,
    resetClone: resetCloneState,
    updateGuide,
    resetHistory: history.reset,
    refreshHistory,
    markSaved,
    renderDocument,
    renderLayers,
    renderOverlay,
    fit,
  });
}
function resizeSurfaces(w, h) {
  resizeDocumentSurfaces([image, overlay, layer, mask, snapshot], w, h);
}
function clearSelectionState() {
  selected = false;
  selectionBounds = null;
  smartSelectionLayer = null;
  smartPickedLayer = null;
  sharedPresence?.setSelection(null);
}
function resetCloneState() {
  source = null;
  sampling = false;
}
function restore(state) {
  restoreDocument(state, {
    size: () => image,
    resize: resizeSurfaces,
    clearSelection: clearSelectionState,
    clearPickedObject() {
      smartPickedLayer = null;
    },
    restoreRevision: documentRevisions.restore,
    replaceLayers(next) {
      layers = next;
    },
    restoreTextBounds(item) {
      textBounds.remember(item.canvas, item.text);
      layerBounds.invalidate(item.canvas);
    },
    activate(id) {
      activeId = id;
      bindActive();
    },
    resetClone: resetCloneState,
    updateGuide,
    renderDocument,
    renderLayers,
    refreshTransform() {
      if (tool === 'transform') transformBounds = layerBounds.get(activeLayer().canvas);
    },
    renderOverlay,
    fit,
    refreshDirtyState,
  });
}
function undo() {
  if (gesture || loadingProject || sharedHold) return;
  if (sharedEditor?.active) return sharedEditor.commands.undo();
  settleOpacity();
  const change = history.undo(documentState);
  if (!change) return;
  restore(change.state);
  if (change.clearMask) clearMask();
  refreshHistory();
}
function redo() {
  if (gesture || loadingProject || sharedHold) return;
  if (sharedEditor?.active) return sharedEditor.commands.redo();
  settleOpacity();
  const change = history.redo(documentState);
  if (!change) return;
  restore(change.state);
  if (change.clearMask) clearMask();
  refreshHistory();
}
function localPoint(e) {
  const r = viewport.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function viewCenter() {
  return { x: viewportWidth / 2, y: viewportHeight / 2 };
}
function constrainView() {
  // Keep a small part of the document reachable even after a long drag.
  const next = constrainViewport({ x: viewX, y: viewY }, zoom, { width: viewportWidth, height: viewportHeight }, image);
  viewX = next.x;
  viewY = next.y;
}
function paintView() {
  const { sizeChanged, zoomChanged } = viewChanges(image.width, image.height, zoom);
  if (sizeChanged) {
    $('rasterSurface').style.width = image.width + 'px';
    $('rasterSurface').style.height = image.height + 'px';
    editorStatus.set('dimensions', image.width + ' × ' + image.height + ' px');
  }
  if (zoomChanged) {
    stage.style.width = image.width * zoom + 'px';
    stage.style.height = image.height * zoom + 'px';
    viewportCommandPort?.setView(zoom, wheelMode);
    if (!viewportCommandPort?.isReactOwned()) {
      $('zoom').textContent = Math.round(zoom * 100) + '%';
      $('minus').disabled = zoom <= 0.01;
      $('plus').disabled = zoom >= 8;
    }
    $('rasterSurface').style.transform = 'scale(' + zoom + ')';
    $('rasterSurface').dataset.pixels = String(zoom >= 4);
    stage.dataset.enlarged = String(zoom >= 2);
  }
  stage.style.transform = 'translate3d(' + viewX + 'px, ' + viewY + 'px, 0)';
  refreshSmartCursor();
  refreshCloneIndicators();
  refreshSelectionHandles();
  refreshTransformFrame();
  alignment.rulers(advancedValue('rulersEnabled'), viewX, viewY, zoom, image.width, image.height);
  alignment.guides(advancedValue('guidesEnabled') ? gesture?.snapGuides : null, zoom);
  manualGuides.render();
  sharedPresence?.refresh();
}
function changeRulers() {
  if (fitMode) fit();
  else scheduleView();
}
function addManualGuide() {
  if (manualGuides.add(advancedValue('guideAxis'), Number(advancedValue('guidePosition')))) say('Guide added.');
  else say('Choose a guide position inside the canvas.');
}
function clearManualGuides() {
  manualGuides.clear();
  say('Guides cleared.');
}
function scheduleView() {
  viewScheduler.schedule();
}
function flushView() {
  viewScheduler.flush();
}
function setZoom(z, anchor = viewCenter(), destination = anchor) {
  if (gesture || (navigation.navigating && !navigation.pinch) || !Number.isFinite(z)) return;
  viewportMotion.stop();
  const next = zoomViewport({ x: viewX, y: viewY }, zoom, z, anchor, destination);
  if (!next) return;
  viewX = next.x;
  viewY = next.y;
  zoom = next.zoom;
  fitMode = false;
  constrainView();
  scheduleView();
}
function panTo(x, y, immediate = false) {
  if (x === viewX && y === viewY) return;
  const previousX = viewX,
    previousY = viewY;
  viewX = x;
  viewY = y;
  constrainView();
  if (viewX === previousX && viewY === previousY) return;
  fitMode = false;
  if (immediate) flushView();
  else scheduleView();
}
function actualSize() {
  if (gesture || touches.size) return;
  setZoom(1);
  fitMode = false;
}
function wheelNavigation(e, now) {
  if (gesture || touches.size) return;
  clonePointer = { clientX: e.clientX, clientY: e.clientY };
  hoverLock.axis = null;
  const { state, action } = planWheelNavigation(
    e,
    now,
    { lastAt: lastWheelAt, axis: wheelAxis },
    { viewportHeight, mode: wheelMode, zoom },
  );
  lastWheelAt = state.lastAt;
  wheelAxis = state.axis;
  if (action.kind === 'pan') viewportMotion.scroll(action.x, action.y);
  else setZoom(action.zoom, localPoint(e));
}
function fit() {
  viewportMotion.stop();
  viewportWidth = viewport.clientWidth;
  viewportHeight = viewport.clientHeight;
  const inset = advancedValue('rulersEnabled') ? 24 : 0;
  const next = fitViewportGeometry({ width: viewportWidth, height: viewportHeight }, image, inset);
  zoom = next.zoom;
  viewX = next.x;
  viewY = next.y;
  fitMode = true;
  flushView();
}
function point(e) {
  return imagePoint(localPoint(e), { x: viewX, y: viewY }, zoom);
}
function resizeViewport() {
  if (gesture || touches.size) return;
  const w = viewport.clientWidth,
    h = viewport.clientHeight;
  if (!w || !h || (w === viewportWidth && h === viewportHeight)) return;
  viewportMotion.stop();
  if (fitMode) fit();
  else {
    viewX += (w - viewportWidth) / 2;
    viewY += (h - viewportHeight) / 2;
    viewportWidth = w;
    viewportHeight = h;
    constrainView();
    scheduleView();
  }
}
new ResizeObserver(resizeViewport).observe(viewport);
const altKey = /Mac|iPhone|iPad/.test(navigator.platform) ? 'Option' : 'Alt';
let cloneButton = document.querySelector('[data-tool="clone"]');
cloneButton.title = 'Clone stamp (C) · use Set source';
cloneButton.setAttribute('aria-label', cloneButton.title);
const commandKey = altKey === 'Option' ? '⌘ / Ctrl' : 'Ctrl';
function refreshModifierHints() {
  propertyPresentation.setModifiers({ shift: shiftHeld, alt: altHeld, command: commandHeld, space });
}
function syncModifiers(e) {
  const shiftChanged = shiftHeld !== !!e.shiftKey;
  const changed = shiftChanged || commandHeld !== !!(e.ctrlKey || e.metaKey);
  shiftHeld = !!e.shiftKey;
  if (shiftChanged) hoverLock.axis = null;
  commandHeld = !!(e.ctrlKey || e.metaKey);
  setAltHeld(!!e.altKey && !e.getModifierState?.('AltGraph'));
  if (changed) refreshModifierHints();
  if (shiftChanged && !gesture) refreshCloneIndicators(false);
}
function hoverPoint() {
  if (gesture) return null;
  const p = clonePointer && shiftHeld && !space && !touches.size && tool !== 'hand' ? point(clonePointer) : null;
  return projectHoverPoint(hoverLock, p, image.width, image.height, directionalPoint);
}
function placeCloneIndicator(el, p, diameter) {
  el.style.left = p.x * zoom + 'px';
  el.style.top = p.y * zoom + 'px';
  el.style.width = diameter * zoom + 'px';
  el.style.height = diameter * zoom + 'px';
}
function refreshCloneIndicators(updateHandles = true) {
  const active = tool === 'clone';
  const picking = active && sampling && !gesture;
  const cursor = $('cloneCursor');
  const anchor = $('cloneAnchor');
  toolPalettePort?.update(tool, picking);
  if (cloneButton?.isConnected && cloneButton.dataset.sampling !== String(picking))
    cloneButton.dataset.sampling = String(picking);
  cursor.dataset.sampling = String(picking);
  const hover = hoverPoint();
  const raw =
    clonePointer && (active || (tool === 'inpaint' && advancedValue('inpaintMaskMode') !== 'move'))
      ? point(clonePointer)
      : null;
  const p = raw && ['clone', 'inpaintBrush'].includes(gesture?.kind) ? gesture.last : (hover ?? raw);
  const inside = p && p.x >= 0 && p.y >= 0 && p.x < image.width && p.y < image.height;
  const panning = space || gesture?.kind === 'pan' || navigation.navigating;
  cursor.hidden = !inside || panning || !!hover;
  anchor.hidden = !active || !source;
  const diameter = ['clone', 'inpaintBrush'].includes(gesture?.kind) ? gesture.width : value('size');
  if (!cursor.hidden) placeCloneIndicator(cursor, p, diameter);
  if (!anchor.hidden) {
    const sample = p && gesture?.kind === 'clone' ? { x: p.x + gesture.offset.x, y: p.y + gesture.offset.y } : source;
    placeCloneIndicator(anchor, sample, diameter);
  }
  const axisCursor = $('axisCursor');
  const constrained =
    hover ||
    ((gesture?.constrained || hasPointerOffset(gesture?.pointerOffset)) &&
      gesture?.last &&
      (gesture.kind !== 'clone' || cursor.hidden));
  axisCursor.hidden = !constrained;
  if (!axisCursor.hidden) {
    const p =
      gesture?.kind === 'pan'
        ? localPoint({ clientX: gesture.last.x, clientY: gesture.last.y })
        : { x: viewX + (hover ?? gesture.last).x * zoom, y: viewY + (hover ?? gesture.last).y * zoom };
    const width =
      hover && ['brush', 'pencil', 'eraser', 'clone', 'inpaint'].includes(tool)
        ? tool === 'pencil'
          ? Math.min(3, value('size'))
          : value('size')
        : gesture?.width || 0;
    const diameter = Math.max(12, width * zoom);
    axisCursor.style.left = p.x + 'px';
    axisCursor.style.top = p.y + 'px';
    axisCursor.style.width = diameter + 'px';
    axisCursor.style.height = diameter + 'px';
  }
  const moving = gesture?.kind === 'pan' || navigation.navigating;
  viewport.style.cursor = !axisCursor.hidden ? 'none' : moving ? 'grabbing' : 'grab';
  if (!axisCursor.hidden || !cursor.hidden) stage.style.cursor = 'none';
  else if (moving) stage.style.cursor = 'grabbing';
  else if (panning || tool === 'hand') stage.style.cursor = 'grab';
  else if (tool === 'transform' || (tool === 'inpaint' && advancedValue('inpaintMaskMode') === 'move'))
    stage.style.cursor = 'move';
  else stage.style.cursor = tool === 'text' ? 'text' : 'crosshair';
  if (updateHandles) {
    refreshSelectionHandles();
    refreshTransformFrame();
  }
}
function syncTemporaryTool() {
  if (gesture || touches.size || (tool === 'inpaint' && altReturnTool === null)) return;
  if (altHeld && altReturnTool === null) {
    altReturnTool = tool;
    choose(tool === 'transform' ? lastNonMoveTool : 'transform', true);
  } else if (!altHeld && altReturnTool !== null) {
    const previous = altReturnTool;
    altReturnTool = null;
    choose(previous, true);
  }
}
function setAltHeld(held) {
  if (altHeld === held) return;
  altHeld = held;
  syncTemporaryTool();
  refreshModifierHints();
}
let hoverFrame = null;
function scheduleHoverRefresh() {
  if (hoverFrame !== null) return;
  hoverFrame = requestAnimationFrame(() => {
    hoverFrame = null;
    if (!gesture) refreshCloneIndicators(false);
  });
}
function trackClonePointer(e) {
  clonePointer = e.pointerType === 'touch' ? null : { clientX: e.clientX, clientY: e.clientY };
  syncModifiers(e);
  if (!gesture && e.pointerType !== 'touch') sampleSharedPresence(point(e));
  if (!gesture && (['clone', 'inpaint'].includes(tool) || shiftHeld || hoverLock.axis)) scheduleHoverRefresh();
}
function sampleSharedPresence(point) {
  if (touches.size > 1) return sharedPresence?.clear();
  sharedPresence?.sample(point, {
    tool,
    drawing: Boolean(
      gesture &&
      ['brush', 'pencil', 'eraser', 'clone', 'inpaintBrush', 'rect', 'ellipse', 'line', 'arrow'].includes(gesture.kind),
    ),
    width: gesture?.width ?? value('size'),
    color: gesture?.color ?? toolValue('color'),
    opacity: gesture?.opacity ?? value('opacity') / 100,
    selection: selected ? selectionBounds : null,
  });
}
function updateGuide() {
  propertyPresentation.setTool(tool, selections.has(tool), shapes.has(tool), altKey, commandKey, sampling, source);
  refreshModifierHints();
  setPropertyButton('sample', { label: sampling ? 'Cancel sampling' : 'Set source', pressed: sampling });
  setPropertyButton('centerMoveLayer', { hidden: tool !== 'transform' });
  setAdvancedField('smartX', { max: String(image.width - 1) });
  setAdvancedField('smartY', { max: String(image.height - 1) });
  stage.setAttribute('aria-label', canvasLabel(tool));
  refreshSmartCursor();
  refreshCloneIndicators();
  refreshSelectionHandles();
}
function choose(t, temporary = false) {
  if (gesture || touches.size || (!temporary && altReturnTool !== null)) return;
  if (!allowSharedTool(t)) return;
  if (!temporary) viewportMotion.stop();
  if (tool === 'inpaint' && t !== 'inpaint') {
    if (aiDialog.open && aiFloating) cancelAi();
    clearMask();
  }
  if (!temporary && !['transform', 'inpaint'].includes(t)) lastNonMoveTool = t;
  const keepRecognition =
    temporary && smartPending && ['smart', 'transform'].includes(tool) && ['smart', 'transform'].includes(t);
  if (!keepRecognition) {
    smartRequest++;
    if (smartPending) finishSmart('Recognition cancelled.');
  }
  hoverLock.axis = null;
  if (!['smart', 'transform'].includes(t)) smartPickedLayer = null;
  tool = t;
  transformBounds = t === 'transform' ? selectionBounds || layerBounds.get(activeLayer().canvas) : null;
  sampling = false;
  toolPalettePort?.update(t, false);
  if (cloneButton?.isConnected)
    for (const b of document.querySelectorAll('[data-tool]'))
      b.setAttribute('aria-pressed', String(b.dataset.tool === t));
  setPropertyButton('sample', { hidden: t !== 'clone' });
  say(toolStatus(t, selections.has(t), shapes.has(t)));
  updateGuide();
  renderOverlay();
  if (sharedPresence) sampleSharedPresence(sharedPresence.port.getLocal().cursor);
}
function refreshSelectionActions() {
  const available = Boolean(selected && selectionBounds && canEdit() && tool !== 'inpaint');
  setPropertyButton('inpaintOpen', { disabled: !selected });
  setPropertyButton('inpaintClear', { disabled: !selected });
  setPropertyButton('clear', { disabled: tool === 'inpaint' });
  setPropertyButton('liftCopy', { disabled: !available });
  setPropertyButton('liftCut', { disabled: !available });
  setAdvancedField('liftFill', { disabled: !available });
  setAdvancedField('liftColor', { disabled: !available || !advancedValue('liftFill') });
  propertyPresentation.setLiftFill(advancedValue('liftFill'));
}
function clearMask() {
  if (gesture || loadingProject) return;
  smartRequest++;
  if (smartPending) finishSmart('Recognition cancelled.');
  mc.clearRect(0, 0, mask.width, mask.height);
  clearSelectionState();
  renderOverlay();
}
function selectionFeatherRadius() {
  return normalizeSelectionFeather(advancedValue('selectionFeather'));
}
function applySelection(draw, mode, radius = 0) {
  smartSelectionLayer = null;
  smartPickedLayer = null;
  smartRequest++;
  if (smartPending) finishSmart('Recognition cancelled.');
  compositeSelection(mask, mc, draw, mode, radius, makeCanvas, featherMask);
  selected = true;
  updateSelectionBounds();
  renderOverlay();
}
function maskMode(e) {
  if (['wand', 'smart'].includes(tool) && e.shiftKey) return 'add';
  return advancedValue('selectionMode');
}
// Selection bounds use image pixels; zoom is applied only to the DOM handles.
function updateSelectionBounds() {
  selectionBounds = selected ? pixelBounds(mask) : null;
  selected = Boolean(selectionBounds);
  sharedPresence?.setSelection(selectionBounds);
}
function refreshSelectionHandles() {
  const handles = $('selectionHandles');
  const b =
    gesture?.kind === 'resize' || gesture?.kind === 'inpaintMaskTransform'
      ? gesture.target || gesture.bounds
      : selectionBounds;
  handles.hidden =
    !b ||
    !(selections.has(tool) || ['wand', 'smart', 'inpaint'].includes(tool)) ||
    navigation.navigating ||
    (!!gesture && !['resize', 'inpaintMaskTransform'].includes(gesture.kind));
  if (handles.hidden) return;
  for (const handle of handles.querySelectorAll('[data-corner]')) {
    const corner = handle.dataset.corner;
    handle.style.left = (b.x + (corner.endsWith('e') ? b.w : 0)) * zoom + 'px';
    handle.style.top = (b.y + (corner.startsWith('s') ? b.h : 0)) * zoom + 'px';
  }
}
function startResize(e, p, corner) {
  if (!selectionBounds || !canEdit()) return;
  if (!beginSharedEdit()) return;
  const b = selectionBounds;
  const { pixels, stencil } = captureSelectionRaster(makeCanvas, activeLayer().canvas, mask, b);
  const documentBefore = prepareEdit();
  replaceActive({ text: null });
  gesture = {
    kind: 'resize',
    pointerId: e.pointerId,
    start: p,
    bounds: b,
    target: b,
    corner,
    pixels,
    stencil,
    documentBefore,
    sourceCanvas: documentBefore.layers.find((item) => item.id === activeId).canvas,
  };
  stage.setPointerCapture(e.pointerId);
}
function previewResize(g, p, e) {
  const next = resizeGeometry(
    g.bounds,
    g.corner,
    { x: p.x - g.start.x, y: p.y - g.start.y },
    e.shiftKey,
    e.ctrlKey || e.metaKey,
  );
  const region = previewSelectionResize(ctx, mc, g, next);
  g.target = next;
  renderDocument(region);
  renderOverlay();
}
function placeText(p) {
  if (!allowSharedTool('text')) return;
  const message = advancedValue('textContent');
  if (!message.trim()) {
    $('textContent').focus();
    say('Type text in the properties panel first.');
    return;
  }
  const metadata = {
    value: message,
    font: advancedValue('textFont').trim() || 'sans-serif',
    color: toolValue('color'),
    x: p.x,
    y: p.y,
    sx: 1,
    sy: 1,
    size: value('size'),
    bold: advancedValue('textBold'),
    italic: advancedValue('textItalic'),
  };
  if (!validText(metadata) || !layerRoom()) return;
  changeLayers(() => {
    const item = {
      ...newLayer(message.trim().slice(0, 40)),
      canvas: textCanvas(metadata),
      text: metadata,
      opacity: value('opacity') / 100,
    };
    layers = insertLayer(layers, activeId, item);
    activeId = item.id;
  }, 'add');
  clearMask();
  say('Editable text layer created.');
}
function refreshTransformFrame() {
  const frame = $('transformFrame');
  const picked = tool === 'smart' && smartPickedLayer === activeId;
  const b = picked
    ? layerBounds.get(activeLayer().canvas)
    : gesture?.kind === 'transform'
      ? gesture.bounds
      : selectionBounds || transformBounds;
  frame.toggleAttribute('data-smart-picked', picked);
  const presentation = transformFramePresentation(
    b,
    picked,
    tool,
    navigation.navigating,
    zoom,
    image.width,
    image.height,
    gesture?.kind === 'transform' ? gesture.angle || 0 : 0,
  );
  frame.toggleAttribute('data-offcanvas', presentation.offCanvas);
  setPropertyButton('centerMoveLayer', { disabled: !b || !canEdit() || selected || Boolean(gesture) });
  frame.hidden = presentation.hidden;
  if (presentation.style) Object.assign(frame.style, presentation.style);
}
function renderOverlay() {
  oc.clearRect(0, 0, overlay.width, overlay.height);
  if (selected && tool !== 'transform') {
    oc.drawImage(mask, 0, 0);
    oc.globalCompositeOperation = 'source-in';
    oc.fillStyle = 'rgba(50,130,255,.22)';
    oc.fillRect(0, 0, overlay.width, overlay.height);
    oc.globalCompositeOperation = 'source-over';
  }
  refreshSelectionHandles();
  refreshTransformFrame();
  refreshSelectionActions();
}
function wand(p, mode) {
  if (!allowSharedTool('wand')) return;
  const w = image.width,
    h = image.height;
  const bits = flood(
    capture().data,
    w,
    h,
    Math.floor(p.x),
    Math.floor(p.y),
    value('tolerance'),
    toolSettingsPort.getValue('contiguous'),
  );
  const tmp = makeCanvas();
  tmp.width = w;
  tmp.height = h;
  const tc = tmp.getContext('2d'),
    pixels = tc.createImageData(w, h);
  for (let i = 0; i < bits.length; i++) pixels.data[i * 4 + 3] = bits[i];
  tc.putImageData(pixels, 0, 0);
  applySelection((c) => c.drawImage(tmp, 0, 0), mode, selectionFeatherRadius());
  say('Magic selection active. Shift adds; use Selection mode to subtract.');
}
let transformBounds = null;
function refreshSmartCursor() {
  const cursor = $('smartCursor');
  cursor.hidden = tool !== 'smart' || !smartKeyboardPoint || document.activeElement !== stage;
  if (cursor.hidden) return;
  cursor.style.left = smartKeyboardPoint.x * zoom + 'px';
  cursor.style.top = smartKeyboardPoint.y * zoom + 'px';
}
function setSmartTarget(point) {
  smartKeyboardPoint = point;
  setAdvancedField('smartX', { value: String(point.x) });
  setAdvancedField('smartY', { value: String(point.y) });
  refreshSmartCursor();
}
function smartKeyboard(e) {
  const target = smartKeyboardTarget(e, {
    tool,
    canvas: e.target === stage,
    busy: Boolean(space || gesture || touches.size),
    point: smartKeyboardPoint,
    width: image.width,
    height: image.height,
    zoom,
    view: { x: viewX, y: viewY },
    viewport: { width: viewportWidth, height: viewportHeight },
  });
  if (!target) return false;
  e.preventDefault();
  setSmartTarget(target.point);
  if (target.select) smartSelect(target.point, maskMode(e));
  if (target.announce) say('Target: ' + target.point.x + ', ' + target.point.y + ' pixels. Enter selects.');
  if (target.pan) panTo(target.pan.x, target.pan.y);
  return true;
}
const smartRecognition = createSmartSelectionSession({
  read: () => ({
    request: smartRequest,
    version: smartImageVersion,
    layerId: activeId,
    tool,
    gesture: Boolean(gesture),
  }),
  nextRequest: () => ++smartRequest,
  worker: () => new Worker(new URL('./smart-selection-worker.js', location.href), { type: 'module' }),
  pixels: (width, height) => sampleSmartSource(activeLayer().canvas, width, height, makeCanvas),
  schedule: (callback, delay) => setTimeout(callback, delay),
  clearTimer: (timer) => clearTimeout(timer),
  pending(value) {
    smartPending = value;
    if (value) setPropertyButton('smartCancel', { disabled: false });
  },
  finish(message) {
    if (document.activeElement === $('smartCancel')) (tool === 'smart' ? $('smartSelectPoint') : stage).focus();
    setPropertyButton('smartCancel', { disabled: true });
    propertyPresentation.setSmartProgress(message);
  },
  progress: (message) => propertyPresentation.setSmartProgress(message),
  say,
});
function finishSmart(message) {
  smartRecognition.finish(message);
}
function cancelSmart() {
  smartRecognition.cancel();
}
function selectExistingSmartObject(p) {
  return selectSmartObject(p, {
    hit: (point) => objectAtPoint(layers, point.x, point.y, (canvas) => layerBounds.get(canvas)),
    source: () => sourceForObject(layers, activeLayer()),
    clearMask,
    select: selectLayer,
    picked: (id) => {
      smartPickedLayer = id;
    },
    target: setSmartTarget,
    refreshFrame: refreshTransformFrame,
    progress: (message) => propertyPresentation.setSmartProgress(message),
    say,
  });
}
function smartSelect(p, mode) {
  if (!allowSharedTool('smart')) return;
  return selectSmartPoint(p, mode, {
    size: () => image,
    selectExisting: selectExistingSmartObject,
    editable: canEdit,
    target: setSmartTarget,
    feather: selectionFeatherRadius,
    method: () => advancedValue('smartMethod'),
    recognize: smartRecognition.start,
    apply(coverage, pw, ph, w, h, mode, radius) {
      const preview = smartMaskSurface(coverage, pw, ph, makeCanvas);
      applySelection((c) => c.drawImage(preview, 0, 0, w, h), mode, radius);
    },
    selected: () => selected,
    refinable: (allowed) => {
      smartSelectionLayer = allowed ? activeId : null;
    },
    say,
  });
}
function extractSelection(cut) {
  if (!selected || !selectionBounds || !canEdit() || !layerRoom()) return null;
  return extractSelectionLayer(
    cut,
    smartSelectionLayer === activeId,
    cut && advancedValue('liftFill'),
    selectionBounds,
    activeLayer(),
    {
      extractSmart: (canvas, bounds) => extractSmartObject(canvas, mask, bounds, makeCanvas),
      extractManual: (canvas, bounds, cut) => extractManualObject(canvas, mask, bounds, makeCanvas, cut),
      prepareEdit,
      documentState,
      makeProjectId,
      newLayer,
      writeObject(canvas, pixels, w, h, x, y) {
        canvas.getContext('2d').putImageData(new ImageData(pixels, w, h), x, y);
      },
      fillPixels: (pixels, coverage) => fillSelectionPixels(pixels, coverage, advancedValue('liftColor')),
      writeBackground: (pixels, x, y) => ctx.putImageData(pixels, x, y),
      replaceActive,
      insertAndActivate(item) {
        layers = insertLayer(layers, activeId, item);
        activeId = item.id;
        bindActive();
      },
      resetClone: resetCloneState,
    },
  );
}
function liftSelection(cut) {
  if (gesture || loadingProject) return;
  if (!beginSharedEdit()) return;
  const before = documentState();
  let extracted;
  try {
    extracted = extractSelection(cut);
  } catch (error) {
    restore(before);
    sharedDocumentEdits.cancel();
    say('Could not extract object: ' + error.message);
    return;
  }
  if (!extracted) {
    sharedDocumentEdits.cancel();
    say('Select visible pixels on an unlocked layer first.');
    return;
  }
  remember(extracted.before);
  clearMask();
  renderDocument();
  renderLayers();
  choose('transform');
  say(cut ? 'Object lifted and background repaired. Drag to move.' : 'Object copied to its own layer.');
}
function textCanvas(metadata) {
  return renderTextSurface(metadata, image.width, image.height, makeCanvas, textFont, textBounds.remember);
}
async function editText(create) {
  if (!allowSharedTool('text') || !beginSharedEdit(create ? 'add' : 'result')) return;
  try {
    await editTextLayer(create, {
      busy: () => Boolean(gesture || loadingProject),
      canEdit,
      currentText: () => activeLayer().text,
      layerRoom,
      defaultText: () => ({
        value: '',
        font: 'sans-serif',
        size: 48,
        color: toolValue('color'),
        x: image.width / 4,
        y: image.height / 4,
        sx: 1,
        sy: 1,
      }),
      generation: () => documentRevisions.generation,
      activeId: () => activeId,
      request: (previous) => requestEditorForm(document, textForm(previous)),
      validText,
      commit(metadata, create) {
        changeLayers(
          () => {
            const canvas = textCanvas(metadata);
            if (create) {
              const item = { ...newLayer(metadata.value.trim().slice(0, 40)), canvas, text: metadata };
              layers = insertLayer(layers, activeId, item);
              activeId = item.id;
            } else replaceActive({ canvas, text: metadata });
          },
          create ? 'add' : 'result',
          true,
        );
      },
      chooseTransform: () => choose('transform'),
      say,
    });
  } finally {
    sharedDocumentEdits.cancel();
  }
}
function smartMoveSource() {
  return smartReturnSource(
    {
      selected,
      selectionLayer: smartSelectionLayer,
      activeId,
      pickedLayer: smartPickedLayer,
      returnTool: altReturnTool,
      previousTool: lastNonMoveTool,
    },
    () => sourceForObject(layers, activeLayer())?.id ?? null,
  );
}
const transformSources = {
  active: activeLayer,
  layers: () => layers,
  editable: canEdit,
  selection: () => ({ selected, bounds: selectionBounds }),
  frame: () => transformBounds,
  bounds: (canvas) => layerBounds.get(canvas),
  returnSource: smartMoveSource,
  select: selectLayer,
  say,
};
function startTransform(e, p, target = e.target) {
  if (!allowSharedTool('transform')) return;
  const corner = target.closest('[data-transform-corner]')?.dataset.transformCorner;
  const next = beginPointerTransform(
    {
      point: p,
      pointerId: e.pointerId,
      corner: corner === undefined ? undefined : Number(corner),
      rotate: Boolean(target.closest('[data-transform-rotate]')),
    },
    { recognizing: smartPending, autoSelect: advancedValue('moveAutoSelect'), loading: loadingProject },
    transformSources,
  );
  if (!next) return;
  if (!beginSharedEdit()) return;
  e.preventDefault();
  gesture = next;
  stage.setPointerCapture(e.pointerId);
}
function getSnapTargets() {
  const objects = [];
  for (const item of layers) {
    if (item.id === activeId || !item.visible || item.opacity <= 0) continue;
    const b = layerBounds.get(item.canvas);
    if (b) objects.push(b);
  }
  return snapTargets(
    image.width,
    image.height,
    Number(advancedValue('snapMargin')) || 0,
    objects,
    manualGuides.values(),
  );
}
function applyTransformSnap(g, next, bypass) {
  return resolveTransformSnap(
    g,
    next,
    advancedValue('snapEnabled'),
    bypass,
    image.width,
    image.height,
    zoom,
    getSnapTargets,
    snapBounds,
  );
}
function moveTransform(g, p, preserve, bypass) {
  updateLayerTransform(g, p, preserve, bypass, {
    activeId: () => activeId,
    activeCanvas: () => activeLayer().canvas,
    context: () => ctx,
    zoom,
    width: image.width,
    height: image.height,
    snap: (bounds, bypass) => applyTransformSnap(g, bounds, bypass),
    guides: () => alignment.guides(advancedValue('guidesEnabled') ? g.snapGuides : null, zoom),
    extract: () => extractSelection(true),
    prepareEdit,
    rasterTransforms,
    replaceText: (text) => replaceActive({ canvas: textCanvas(text), text }),
    renderDocument,
    refreshFrame: refreshTransformFrame,
    say,
  });
}
function moveKeyboard(e) {
  if (!allowSharedTool('transform')) return false;
  return transformKeyboardCommand(
    e,
    {
      tool,
      canvasTarget: e.target === stage,
      gesture: Boolean(gesture),
      touching: touches.size > 0,
      space,
      recognizing: smartPending,
      loading: loadingProject,
    },
    transformSources,
    { consume: () => e.preventDefault(), run: runKeyboardTransform },
  );
}
function runKeyboardTransform(g, end) {
  if (!beginSharedEdit()) return;
  runImmediateTransform(g, end, {
    set: (next) => {
      gesture = next;
    },
    move: moveTransform,
    finish: finishTransform,
    syncTool: syncTemporaryTool,
    say,
  });
}
function centerMoveLayer() {
  if (!allowSharedTool('transform')) return;
  centerTransformLayer(
    { tool, gesture: Boolean(gesture), loading: loadingProject, width: image.width, height: image.height },
    transformSources,
    { run: runKeyboardTransform, focus: () => stage.focus({ preventScroll: true }) },
  );
}
function finishTransform(g, cancel) {
  finishLayerTransform(g, cancel, {
    restore,
    clearMask,
    selectLayer,
    shouldReturnToSmart: () => altReturnTool === null,
    chooseSmart: () => choose('smart'),
    remember,
    renderLayers,
    say,
    refreshBounds() {
      transformBounds = selectionBounds || layerBounds.get(activeLayer().canvas);
    },
    renderOverlay,
    resizeViewport,
  });
  if (cancel || !g.changed) sharedDocumentEdits.cancel();
}
function clearLayer() {
  lc.clearRect(0, 0, layer.width, layer.height);
}
const compositeStroke = createStrokeCompositor(makeCanvas, layer, mask);
const publishRasterCommit = publishRasterCommits(document, (error) =>
  say('Raster commit could not be delivered: ' + error.message),
);
function composite(before, erase, opacity, region = null) {
  if (region && (!region.w || !region.h)) return;
  compositeStroke(ctx, before, erase, opacity, selected, region);
  renderDocument(region);
}
function freehandStroke(a, b, g, pressure = g.pressure) {
  const feather = g.kind === 'brush' ? g.feather : 0;
  pressureSegments(a, b, g.width, g.pressure, pressure, (from, to, width) =>
    paintFeatheredSegment(lc, from, to, width, g.color, feather),
  );
  g.pressure = pressure;
}
const { cloneDab, cloneLine } = createCloneStamp(dab, snapshot, lc);
function applyPointTool(p) {
  if (sharedDocumentEdits.pending || !allowSharedTool(tool)) return;
  if (tool === 'fill' && objectRasterEdit() && !beginSharedEdit()) return;
  runPointTool(
    { tool, x: p.x, y: p.y, width: image.width, height: image.height },
    {
      sample: (x, y) => displayCtx.getImageData(x, y, 1, 1).data,
      sampledColor,
      setColor: (color) => toolSettingsPort.apply('color', color),
      say,
      canEdit,
      pixels: () => capture().data,
      settings: () => ({
        tolerance: value('tolerance'),
        contiguous: toolSettingsPort.getValue('contiguous'),
        color: toolValue('color'),
        opacity: value('opacity') / 100,
        selection: selected ? selectionBounds : null,
      }),
      selection: (b) => mc.getImageData(b.x, b.y, b.w, b.h).data,
      fill: fillPatch,
      activeLayer,
      prepare: prepareEdit,
      clearText: () => replaceActive({ text: null }),
      clearStroke: clearLayer,
      draw({ bounds, pixels }) {
        lc.putImageData(new ImageData(pixels, bounds.w, bounds.h), bounds.x, bounds.y);
      },
      composite: (original, opacity, bounds) => composite(original.canvas, false, opacity, bounds),
      originalPixels: (original, b) => original.canvas.getContext('2d').getImageData(b.x, b.y, b.w, b.h).data,
      currentPixels: (b) => ctx.getImageData(b.x, b.y, b.w, b.h).data,
      restoreLayer: replaceActive,
      renderDocument,
      remember,
      renderLayers,
      publish(before, bounds) {
        if (sharedDocumentEdits.published(before)) return;
        publishRasterCommit(
          'fill',
          before.layers.find((item) => item.id === activeId),
          activeLayer(),
          bounds,
        );
      },
    },
  );
  sharedDocumentEdits.cancel();
  sharedEditor?.flush();
}
function startDrawing(p, e, axis, mode) {
  if (sharedDocumentEdits.pending || !allowSharedTool(tool)) return;
  if (!selections.has(tool) && objectRasterEdit() && !beginSharedEdit()) return;
  beginDrawingGesture(
    tool,
    p,
    e,
    axis,
    mode,
    {
      size: value('size'),
      color: toolValue('color'),
      opacity: value('opacity') / 100,
      feather: value(tool === 'brush' ? 'brushFeather' : 'feather') / 100,
      filled: toolSettingsPort.getValue('filled'),
    },
    {
      width: image.width,
      height: image.height,
      isSelection: (kind) => selections.has(kind),
      isShape: (kind) => shapes.has(kind),
      setGesture: (next) => {
        gesture = next;
      },
      capture: (pointerId) => stage.setPointerCapture(pointerId),
      refreshSelection: refreshSelectionHandles,
      prepareEdit,
      sourceCanvas: (state) => state.layers.find((item) => item.id === activeId).canvas,
      clearText: () => replaceActive({ text: null }),
      clearLayer,
      captureClone() {
        sc.clearRect(0, 0, snapshot.width, snapshot.height);
        sc.drawImage(activeLayer().canvas, 0, 0);
        return source;
      },
      refreshClone: refreshCloneIndicators,
      cloneDab,
      freehandStroke,
      composite,
    },
  );
  sampleSharedPresence(p);
}
function startMaskInput(e, p, corner) {
  if (!allowSharedTool('inpaint')) return;
  beginMaskInput(e, p, corner, {
    editable: canEdit,
    generating: () => Boolean(aiRequest),
    mode: () => advancedValue('inpaintMaskMode'),
    bounds: () => selectionBounds,
    width: () => value('size'),
    create: (bounds, point, mode, handle, size) => beginMaskGesture(mask, layer, bounds, point, mode, handle, size),
    set(next) {
      gesture = next;
    },
    capture: (id) => stage.setPointerCapture(id),
    selected() {
      selected = true;
    },
    stroke: (gesture, point) => strokeMask(gesture, layer, point),
    paint: paintGesture,
    say,
  });
}
function start(e) {
  if (sharedHold || sharedDocumentEdits.pending) return;
  if (!space && e.button !== 1 && stage.contains(e.target) && !allowSharedTool(tool)) return;
  beginEditorGesture(e, {
    read: () => ({
      busy: Boolean(gesture),
      loading: loadingProject,
      tool,
      space,
      sampling,
      hasSource: Boolean(source),
      isSelection: selections.has(tool),
    }),
    settle: settleOpacity,
    flushView,
    track: trackClonePointer,
    focus: () => stage.focus({ preventScroll: true }),
    point,
    target: (event) => event.target,
    inside: (target) => stage.contains(target),
    hover: hoverPoint,
    hitTarget: (event, point, raw) =>
      document.elementFromPoint(event.clientX + (point.x - raw.x) * zoom, event.clientY + (point.y - raw.y) * zoom),
    stage: () => stage,
    corner(target) {
      const handle = target.closest('[data-corner]');
      return { handle: Boolean(handle), corner: handle?.dataset.corner };
    },
    canEdit,
    beginPan: () => viewportMotion.begin(),
    setPan(next) {
      gesture = next;
    },
    refreshPointer: refreshCloneIndicators,
    captureViewport: (id) => viewport.setPointerCapture(id),
    mask: startMaskInput,
    invalidateSmart: () => ++smartRequest,
    smartPending: () => smartPending,
    finishSmart,
    resize: startResize,
    pointTool: applyPointTool,
    text: placeText,
    sample(point) {
      source = point;
      sampling = false;
    },
    guide: updateGuide,
    overlay: renderOverlay,
    transform: startTransform,
    currentTransform: () => gesture,
    axis: () => hoverLock.axis,
    smart: smartSelect,
    wand,
    maskMode,
    drawing: startDrawing,
    say,
  });
}
const directionalPoint = (g, p, held, origin) => projectDirection(g, p, held, origin, snapDirection);
function initializeDragModifiers(e) {
  initializeGestureModifiers(gesture, e, point, refreshCloneIndicators);
}
function move(e, deferPreview = false) {
  routePointerMovement(gesture, e, deferPreview, {
    point,
    direction: directionalPoint,
    pan: (dx, dy) => viewportMotion.drag(dx, dy),
    maskStroke: (gesture, point) => strokeMask(gesture, layer, point),
    maskTransform: (gesture, point, event) => previewMaskTransform(gesture, mask, point, resizeGeometry, event),
    overlay: renderOverlay,
    transform: moveTransform,
    resize: previewResize,
    paint: paintGesture,
    refreshIndicators: refreshCloneIndicators,
    draw(g, p, e, previousEvent, pressure, deferPreview) {
      moveDrawingGesture(g, p, e, previousEvent, pressure, deferPreview, {
        width: image.width,
        height: image.height,
        isShape: (kind) => shapes.has(kind),
        isSelection: (kind) => selections.has(kind),
        direction: (point, held, origin) => directionalPoint(g, point, held, origin),
        geometry: dragGeometry,
        drawShape(gesture, point) {
          clearLayer();
          shape(
            lc,
            gesture.kind,
            gesture.from ?? gesture.start,
            point,
            gesture,
            layer.width,
            layer.height,
            shapePoints,
          );
        },
        cloneLine,
        freehandStroke,
        paint: paintGesture,
        refreshIndicators: refreshCloneIndicators,
      });
    },
  });
  if (gesture?.kind !== 'pan' && gesture?.last) sampleSharedPresence(gesture.last);
}
function paintGesture(g) {
  renderGesturePreview(g, {
    zoom,
    overlay: oc,
    previewMask: (gesture) => previewMaskStroke(gesture, mask, layer),
    renderOverlay,
    isSelection: (kind) => selections.has(kind),
    isShape: (kind) => shapes.has(kind),
    composite,
    refreshIndicators: refreshCloneIndicators,
  });
}
// Preserve every freehand sample while limiting expensive previews to one per frame.
const gestureQueue = createGestureQueue(requestAnimationFrame, cancelAnimationFrame, (batch) => {
  const g = gesture;
  if (!g) return;
  const freehand = incrementalDrag(g) && g.kind !== 'pan';
  if (freehand) {
    for (const event of batch) move(event, true);
    paintGesture(g);
  } else move(batch.at(-1));
});
function queueGestureMove(e) {
  const g = gesture;
  if (!g) return;
  const freehand = incrementalDrag(g) && g.kind !== 'pan';
  const events = drawingSamples(e, freehand);
  gestureQueue.enqueue(events, freehand);
}
function finish(e, cancel = false) {
  finishGesture(e, cancel);
  sharedPresence?.end();
  syncTemporaryTool();
  sharedEditor?.flush();
}
function finishGesture(e, cancel = false) {
  completeGesture(e, cancel, {
    current: () => gesture,
    discard: () => gestureQueue.discard(),
    flush: () => gestureQueue.flush(),
    move,
    clearGesture() {
      gesture = null;
    },
    clearGuides: () => alignment.guides(null, zoom),
    pointer(next) {
      clonePointer = next;
    },
    axis(next) {
      hoverLock.axis = next;
    },
    flushView,
    resize: resizeViewport,
    stopPan: () => viewportMotion.stop(),
    releasePan: () => viewportMotion.release(),
    refreshPointer: refreshCloneIndicators,
    mask(g, cancel) {
      completeInpaintMask(g, cancel, {
        restore: (g) => restoreMask(g, mask),
        clearStroke: clearLayer,
        select() {
          selected = true;
        },
        updateBounds: updateSelectionBounds,
        overlay: renderOverlay,
        pointer: refreshCloneIndicators,
        resize: resizeViewport,
        selected: () => selected,
        open: () => openAi(true),
      });
    },
    selectionResize(g, cancel) {
      completeSelectionResize(g, cancel, {
        restore,
        restoreMask(g) {
          mc.clearRect(0, 0, mask.width, mask.height);
          mc.drawImage(g.stencil, g.bounds.x, g.bounds.y);
        },
        markResize: (state) => resizeHistory.add(state),
        remember,
        layers: renderLayers,
        updateBounds: updateSelectionBounds,
        render: renderDocument,
        overlay: renderOverlay,
        resize: resizeViewport,
      });
    },
    transform: finishTransform,
    drawing(g, cancel) {
      finishDrawingGesture(g, cancel, selections.has(g.kind), {
        applySelection(g) {
          applySelection(
            (c) => {
              selectionPath(c, g.kind, g.from ?? g.start, g.last, g.points);
              c.fillStyle = '#fff';
              c.fill();
            },
            g.mode,
            selectionFeatherRadius(),
          );
        },
        restore,
        remember,
        renderLayers,
        publish(g) {
          if (sharedDocumentEdits.published(g.documentBefore)) return;
          const region = gestureCommitRegion(g, shapes.has(g.kind), image.width, image.height);
          publishRasterCommit(
            g.kind,
            g.documentBefore.layers.find((item) => item.id === activeId),
            activeLayer(),
            region,
          );
        },
        clearLayer,
        renderOverlay,
        resizeViewport,
      });
    },
  });
  sharedDocumentEdits.cancel();
}
function shouldDeferTouch(e) {
  return shouldDeferPointerAction(
    stage.contains(e.target),
    Boolean(e.target.closest('[data-corner], [data-transform-corner], [data-transform-rotate]')),
    space,
    tool,
    sampling,
  );
}
const pointerSessionPorts = {
  state: () => ({ loading: Boolean(loadingProject || sharedHold), gesture }),
  touches,
  beginNavigation: (e, cancel) => navigation.begin(e, localPoint(e), () => shouldDeferTouch(e), cancel),
  moveNavigation: (e) =>
    navigation.move(e, localPoint(e), {
      localPoint,
      beginPan(dx, dy) {
        clonePointer = null;
        viewportMotion.begin();
        panTo(viewX + dx, viewY + dy);
        refreshCloneIndicators();
      },
      zoom: (ratio, from, to) => setZoom(zoom * ratio, from, to),
      drag: viewportMotion.drag,
    }),
  endNavigation: (e, cancel) =>
    navigation.end(e, cancel, {
      begin: viewportMotion.begin,
      finishPan(cancel) {
        clonePointer = null;
        flushView();
        resizeViewport();
        if (cancel) viewportMotion.stop();
        else viewportMotion.release();
      },
      start,
      resize: resizeViewport,
    }),
  resetNavigation: () => navigation.reset(),
  cancelGesture: (pointerId) => finish({ pointerId }, true),
  capture: (pointerId) => viewport.setPointerCapture(pointerId),
  releaseCapture(id) {
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
  },
  clearPointer() {
    clonePointer = null;
  },
  clearHover() {
    hoverLock.axis = null;
  },
  refreshNavigation() {
    refreshCloneIndicators();
    refreshSelectionHandles();
    refreshTransformFrame();
  },
  resize: resizeViewport,
  start,
  modifiers: initializeDragModifiers,
  syncModifiers,
  move,
  track: trackClonePointer,
  queue: queueGestureMove,
  finish,
  stopMotion: () => viewportMotion.stop(),
};
viewport.addEventListener('pointerdown', (e) => beginPointerSession(e, pointerSessionPorts));
stage.addEventListener('pointerenter', trackClonePointer);
stage.addEventListener('focus', refreshSmartCursor);
stage.addEventListener('blur', refreshSmartCursor);
viewport.addEventListener('pointermove', (e) => movePointerSession(e, pointerSessionPorts));
stage.addEventListener('pointerleave', () => {
  sharedPresence?.clear();
  clonePointer = null;
  hoverLock.axis = null;
  if (!viewScheduler.pending()) refreshCloneIndicators();
});
function cancelNavigation() {
  cancelPointerSession(pointerSessionPorts);
  sharedPresence?.clear();
  sharedEditor?.flush();
}
function endPointer(e, cancel = false) {
  endPointerSession(e, cancel, pointerSessionPorts);
  sharedPresence?.end();
  sharedEditor?.flush();
}
viewport.addEventListener('pointerup', (e) => {
  endPointer(e);
  syncTemporaryTool();
});
viewport.addEventListener('pointercancel', (e) => {
  endPointer(e, true);
  syncTemporaryTool();
});
viewport.addEventListener('lostpointercapture', (e) => {
  if (stage.hasPointerCapture(e.pointerId) || viewport.hasPointerCapture(e.pointerId)) return;
  endPointer(e, true);
});
viewport.addEventListener('contextmenu', (e) => e.preventDefault());
function deleteSelection() {
  if (!allowSharedTool('rectSelect')) return;
  if (tool === 'inpaint') {
    clearMask();
    return;
  }
  if (gesture || !selected) {
    say('Select an area before deleting.');
    return;
  }
  if (!canEdit() || loadingProject) {
    say('Select a visible, unlocked layer to edit.');
    return;
  }
  settleOpacity();
  if (!beginSharedEdit()) return;
  const before = prepareEdit();
  replaceActive({ text: null });
  eraseSelectedPixels(ctx, mask);
  remember(before);
  renderDocument();
  renderLayers();
}
function selectAll() {
  if (sharedDocumentEdits.pending || !allowSharedTool('rectSelect')) return;
  if (gesture || loadingProject) return;
  applySelection((c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, mask.width, mask.height);
  }, 'replace');
}
function invert() {
  if (sharedDocumentEdits.pending || !allowSharedTool('rectSelect')) return;
  if (gesture || loadingProject) return;
  smartSelectionLayer = null;
  smartPickedLayer = null;
  smartRequest++;
  if (smartPending) finishSmart('Recognition cancelled.');
  if (!selected) {
    selectAll();
    return;
  }
  invertSelectionPixels(mc, mask.width, mask.height);
  updateSelectionBounds();
  renderOverlay();
}
function openFile(file, asLayer = false) {
  if (sharedEditor?.active && !asLayer) return blockSharedChange();
  if (sharedHold || sharedDocumentEdits.pending || !sharedDocumentEdits.access('add').allowed) return;
  void importImageFile(file, asLayer, {
    busy: () => Boolean(gesture || loadingProject),
    generation: () => documentRevisions.generation,
    createUrl: (file) => URL.createObjectURL(file),
    revokeUrl: (url) => URL.revokeObjectURL(url),
    load: (url) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      }),
    maxPixels,
    maxLayerPixels,
    documentSize: () => ({ width: image.width, height: image.height }),
    makeCanvas,
    currentLayerPixels: () => countRetainedLayerPixels(layers, rasterTransforms.retained),
    pixelBounds,
    addLayer,
    confirmDiscard,
    replaceDocument(img, w, h, name) {
      resetCanvas(w, h);
      ctx.drawImage(img, 0, 0);
      renderDocument();
      renderLayers(true);
      startRecent(name);
      void refreshRecoveryDrafts().catch(recoveryError);
    },
    say,
  });
}
async function newImage() {
  if (blockSharedChange()) return;
  return createBlankImage({
    busy: () => Boolean(gesture || loadingProject),
    generation: () => documentRevisions.generation,
    request: () => requestEditorForm(document, canvasForm(maxPixels)),
    maxPixels,
    confirmDiscard,
    create(w, h, name) {
      resetCanvas(w, h);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      renderDocument();
      renderLayers(true);
      startRecent(name);
    },
    refreshRecent: refreshRecoveryDrafts,
    recoveryError,
    say,
  });
}
let nativeAiDialog = $('aiDialog');
const nativeAiEvents = new AbortController();
const aiDialog = createInpaintDialogPort(nativeAiDialog, $('aiTitle'));
let aiRequest = null;
let aiFloating = false;
let aiStatusRequest = null;
const aiFormState = createInpaintFormState((state) => {
  if (nativeAiDialog && !aiDialog.isReactOwned()) renderNativeInpaintForm($, state);
});
function aiStatus(message) {
  aiFormState.update({ status: message });
}
async function runLocalInpaint(crop, cropMask, signal, texture = false, blend = 'auto') {
  if (signal.aborted) throw new Error('Repair cancelled.');
  const w = crop.width,
    h = crop.height;
  const pixels = crop.getContext('2d').getImageData(0, 0, w, h).data;
  const coverage = cropMask.getContext('2d').getImageData(0, 0, w, h).data;
  const result = await runRepairWorker(
    { w, h, pixels, coverage, texture, blend },
    signal,
    () => new Worker(new URL('./inpaint-worker.js', location.href), { type: 'module' }),
  );
  crop.getContext('2d').putImageData(new ImageData(result, w, h), 0, 0);
  return crop;
}
function openAi(floating = false) {
  if (sharedDocumentEdits.pending || !allowSharedTool('inpaint')) return;
  if (gesture || touches.size || loadingProject || aiDialog.open) return;
  if (!canEdit()) {
    say('Select a visible, unlocked layer to edit.');
    return;
  }
  if (!selected || !selectionBounds) {
    say('Select the area to edit first using Rectangle, Ellipse, Lasso or Magic wand.');
    if (!selections.has(tool) && tool !== 'wand') choose('rectSelect');
    say('Select an area, then choose AI fill.');
    return;
  }
  aiFormState.update({
    mode: 'local',
    busy: false,
    status: '',
    geminiAvailable: false,
    geminiVisible: location.hostname === '127.0.0.1',
    geminiReason: '',
  });
  space = false;
  setAltHeld(false);
  aiFloating = floating === true;
  if (aiFloating) {
    const box = stage.getBoundingClientRect();
    aiDialog.showFloating({
      x: box.left + (selectionBounds.x + selectionBounds.w) * zoom + 12,
      y: box.top + selectionBounds.y * zoom,
    });
  } else aiDialog.showModal();
  if (location.hostname !== '127.0.0.1') return;
  const controller = new AbortController();
  aiStatusRequest = controller;
  fetch('/paint/ai/status', { cache: 'no-store', signal: controller.signal })
    .then(async (response) => {
      if (!response.ok || !(await response.json()).available)
        throw new Error('Start the local Paint launcher with the shared Workbench runner token from the vault.');
      if (aiStatusRequest === controller && aiDialog.open) {
        const { mode } = aiFormState.getSnapshot();
        aiFormState.update({
          geminiAvailable: true,
          mode: !aiRequest && aiFloating && mode === 'local' ? 'gemini' : mode,
        });
      }
    })
    .catch((error) => {
      if (aiStatusRequest === controller && aiDialog.open)
        aiFormState.update({ geminiReason: error.message || 'Private Gemini is unavailable.' });
    })
    .finally(() => {
      if (aiStatusRequest === controller) aiStatusRequest = null;
    });
}
function cancelAi() {
  if (aiStatusRequest) aiStatusRequest.abort();
  aiStatusRequest = null;
  if (aiRequest) aiRequest.abort();
  aiRequest = null;
  aiFormState.update({ busy: false });
  aiDialog.close();
}
nativeAiDialog?.addEventListener(
  'keydown',
  (event) => {
    if (aiFloating && event.key === 'Escape') {
      event.preventDefault();
      cancelAi();
      stage.focus({ preventScroll: true });
    }
  },
  { signal: nativeAiEvents.signal },
);
nativeAiDialog?.addEventListener(
  'cancel',
  (event) => {
    event.preventDefault();
    cancelAi();
  },
  { signal: nativeAiEvents.signal },
);
async function generateInpaint() {
  if (!allowSharedTool('inpaint') || !beginSharedEdit()) return;
  const form = aiFormState.getSnapshot();
  try {
    return await runInpaint(
      { ...form, disabled: form.generateDisabled, local: location.hostname === '127.0.0.1' },
      {
        busy: () => Boolean(aiRequest || gesture),
        hasSelection: () => Boolean(selected && selectionBounds),
        request: {
          current: () => aiRequest,
          set: (controller) => {
            aiRequest = controller;
          },
          busy: (busy) => aiFormState.update({ busy }),
          error: aiStatus,
        },
        status: aiStatus,
        settle: settleOpacity,
        snapshot() {
          const state = documentState();
          const pixels = capture();
          const selection = mc.getImageData(0, 0, pixels.width, pixels.height);
          const coverage =
            aiFloating && value('inpaintFeather') > 0
              ? featherMask(mask, value('inpaintFeather'))
                  .getContext('2d')
                  .getImageData(0, 0, pixels.width, pixels.height).data
              : selection.data;
          return { state, pixels, selection, coverage, source: activeLayer().canvas, mask };
        },
        target: () => ({
          editable: sharedDocumentEdits.pending || canEdit(),
          activeId,
          layers,
          width: image.width,
          height: image.height,
          selected,
          get pixels() {
            return capture().data;
          },
          get selection() {
            return mc.getImageData(0, 0, image.width, image.height).data;
          },
        }),
        context: () => ctx,
        generation: {
          makeCanvas,
          fetch,
          async decode(source) {
            const image = new Image();
            image.src = source;
            await image.decode();
            return image;
          },
          local: runLocalInpaint,
          seamRadius,
          matchSeam: matchInpaintSeam,
          imageData: (pixels, width, height) => new ImageData(pixels, width, height),
        },
        commit(state, pixels, bounds) {
          prepareEdit();
          replaceActive({ text: null });
          ctx.putImageData(pixels, bounds.left, bounds.top);
          const edit = sharedEditor?.active
            ? sharedMaskedResult(
                activeLayer(),
                state.layers.find((item) => item.id === activeId).canvas,
                pixels,
                bounds.left,
                bounds.top,
              )
            : undefined;
          remember(state, edit);
          renderDocument();
          renderLayers();
        },
        complete(gemini) {
          clearMask();
          aiDialog.close();
          say((gemini ? 'Gemini fill' : 'Local repair') + ' applied. Undo restores the original.');
        },
      },
    );
  } finally {
    sharedDocumentEdits.cancel();
    sharedEditor?.flush();
  }
}
// Native and React forms invoke the same engine actions without copying DOM handlers.
const inpaintActions = {
  setMode: (mode) => aiFormState.setField('mode', mode),
  setBlend: (blend) => aiFormState.setField('blend', blend),
  setPrompt: (prompt) => aiFormState.setField('prompt', prompt),
  cancel: cancelAi,
  generate: generateInpaint,
};
if (nativeAiDialog) {
  $('aiMode').onchange = (event) => inpaintActions.setMode(event.target.value);
  $('aiBlend').onchange = (event) => inpaintActions.setBlend(event.target.value);
  $('aiPrompt').oninput = (event) => inpaintActions.setPrompt(event.target.value);
  $('aiCancel').onclick = inpaintActions.cancel;
  $('aiForm').onsubmit = (event) => {
    event.preventDefault();
    void inpaintActions.generate();
  };
}
let nativeUpscaleDialog = $('upscaleDialog');
const nativeUpscaleEvents = new AbortController();
const upscaleDialog = createUpscaleDialogPort(nativeUpscaleDialog);
const upscaleFeedback = createUpscaleFeedback((state) => {
  if (nativeUpscaleDialog && !upscaleDialog.isReactOwned()) renderNativeUpscaleFeedback($, state);
});
const { modelKey, openModelCache, detectModelStorage, getModelBytes, getRuntimeFiles } = createModelStore();
let localModelStorage = null;
const upscaleSettings = createUpscaleSettings((state) => {
  if (nativeUpscaleDialog && !upscaleDialog.isReactOwned()) renderNativeUpscaleSettings($, state);
});
const seedAvailability = createSeedAvailability({
  hostname: location.hostname,
  fetch: (url, init) => fetch(url, init),
  headers: modelHeaders,
  open: () => upscaleDialog.open,
  busy: () => Boolean(upscaleJobs.busy() || modelDownload),
  model: () => upscaleSettings.getSnapshot().model,
  update: (patch) => upscaleSettings.update(patch),
  fallback() {
    upscaleSettings.update({ model: 'photo' });
    upscaleOptions();
  },
});
function refreshSeedVR2() {
  return seedAvailability.refresh();
}
let modelDownload = null;
const modelView = createUpscaleModelView((state, previous) => {
  if (nativeUpscaleDialog && !upscaleDialog.isReactOwned()) renderNativeUpscaleModels($, state, modelAction, previous);
});
function modelAction(row) {
  if (modelDownload || upscaleJobs.busy()) return;
  return row.downloaded ? removeCachedModel(row.id) : prepareModels([row.id]);
}
const modelCatalogue = {
  models: upscaleModels,
  labels: modelLabels,
  runtimeFiles,
  modelKey,
  runtimeKey: (file) => location.origin + '/paint/runtime-cache/1.22.0/' + file,
};
const modelInventory = createModelInventory(modelCatalogue, {
  detect: detectModelStorage,
  cache: openModelCache,
  persisted: () => navigator.storage?.persisted?.() ?? Promise.resolve(false),
  busy: () => Boolean(modelDownload || upscaleJobs.busy()),
  canPersist: () => Boolean(navigator.storage?.persist),
  storage: (value) => {
    localModelStorage = value;
  },
  update: (patch) => modelView.update(patch),
});
const modelOperations = createModelOperations({
  current: () => modelDownload,
  set: (controller) => {
    modelDownload = controller;
  },
  upscaling: () => upscaleJobs.busy(),
  busy: (busy) => upscaleSettings.update({ busy }),
  update: (patch) => modelView.update(patch),
  options: upscaleOptions,
  refresh: refreshModelManager,
});
const modelStoragePorts = {
  refresh: refreshModelManager,
  storage: () => localModelStorage,
  cache: openModelCache,
  model: getModelBytes,
  runtime: getRuntimeFiles,
  persist: navigator.storage?.persist ? () => navigator.storage.persist() : undefined,
  feedback: modelDownloadFeedback,
  fetch: (url, init) => fetch(url, init),
  headers: modelHeaders,
};
function refreshModelManager() {
  return modelInventory.refresh();
}
function requestModelPersistence() {
  return persistModels(modelOperations, modelStoragePorts.persist);
}
function prepareModels(ids) {
  return downloadModels(ids, modelCatalogue, modelOperations, modelStoragePorts);
}
function removeCachedModel(id) {
  return removeModel(id, modelCatalogue, modelOperations, modelStoragePorts);
}
const upscaleResultView = createUpscaleResultView((state) => {
  if (nativeUpscaleDialog && !upscaleDialog.isReactOwned()) renderNativeUpscaleResult($, state);
});
const upscaleResultExport = createUpscaleResultExport({
  result: () => upscaleResultView.getSnapshot().result,
  encode: (canvas) => new Promise((resolve) => canvas.toBlob(resolve, 'image/png')),
  download: downloadBlob,
  status: (status) => upscaleFeedback.update({ status }),
});
let sharedUpscale = null;
const upscaleJobs = createUpscaleJobs({
  clear: clearUpscaleImage,
  running(running) {
    upscaleSettings.update({ busy: running, running });
    upscaleFeedback.update({ running, progress: null });
  },
  feedback: (patch) => upscaleFeedback.update(patch),
  complete: (result, original) => upscaleResultView.complete(result, original, maxPixels),
  stopped: () => void refreshModelManager(),
});
function clearUpscaleImage() {
  upscaleResultExport.cancel();
  upscaleResultView.clear();
}
function discardUpscaleResult() {
  if (sharedUpscale) sharedUpscale.port.cancel(sharedUpscale.checkpoint);
  sharedUpscale = null;
  clearUpscaleImage();
}
function upscaleOptions() {
  if (upscaleJobs.busy() || modelDownload) return;
  discardUpscaleResult();
  const state = upscaleOptionsState(image.width, image.height, upscaleSettings.getSnapshot(), upscaleModels);
  upscaleSettings.update({ valid: state.valid, busy: false });
  upscaleFeedback.update(state.feedback);
}
function stopUpscale() {
  upscaleJobs.stop();
}
function closeUpscale() {
  seedAvailability.cancel();
  stopUpscale();
  modelDownload?.abort();
  discardUpscaleResult();
  upscaleDialog.close();
}
function openUpscale() {
  if (sharedDocumentEdits.pending || !allowSharedTool('upscale')) return;
  if (gesture || touches.size || loadingProject || exporter.isBusy() || aiDialog.open || upscaleDialog.open) return;
  settleOpacity();
  space = false;
  setAltHeld(false);
  upscaleOptions();
  upscaleDialog.showModal();
  void refreshModelManager();
  void refreshSeedVR2();
}
function deleteUpscaleRuntime() {
  return removeRuntime(modelCatalogue, modelOperations, modelStoragePorts);
}
nativeUpscaleDialog?.addEventListener(
  'cancel',
  (event) => {
    event.preventDefault();
    closeUpscale();
  },
  { signal: nativeUpscaleEvents.signal },
);
function compareUpscale() {
  upscaleResultView.compare();
}
function saveUpscale() {
  return upscaleResultExport.save();
}
async function useUpscale() {
  if (sharedEditor?.active) {
    const canvas = upscaleResultView.getSnapshot().result;
    if (!canvas || !validExportSize(canvas.width, canvas.height, maxPixels)) return;
    if (!sharedUpscale || sharedHold) {
      upscaleFeedback.update({ status: 'Start a new result from the current shared project, or save this PNG.' });
      return;
    }
    if (
      !confirm(
        'Replace the shared canvas with this upscaled image? This starts a new shared version and clears shared undo history. Other participants must reopen the project. The previous version is retained for recovery.',
      )
    )
      return;
    if (upscaleResultView.getSnapshot().result !== canvas) return;
    const pending = sharedUpscale;
    let result;
    try {
      const item = newLayer('Upscaled image', canvas.width, canvas.height);
      const context = item.canvas.getContext('2d');
      if (!context) throw new Error('Could not prepare the shared upscaled image.');
      context.drawImage(canvas, 0, 0);
      result = captureSharedSource({ width: canvas.width, height: canvas.height, layers: [item] }, rasterTransforms);
    } catch (error) {
      upscaleFeedback.update({ status: error.message || 'Could not prepare the shared upscaled image.' });
      return;
    }
    sharedUpscale = null;
    upscaleResultExport.cancel();
    upscaleDialog.close();
    try {
      await pending.port.replace(result, pending.checkpoint);
      discardUpscaleResult();
      say('Shared canvas replaced. The previous version is available in shared project versions.');
    } catch {
      upscaleFeedback.update({
        status: 'Shared replacement was not confirmed. Save this PNG or open saved shared copies for recovery.',
      });
      upscaleDialog.showModal();
    }
    return;
  }
  return applyUpscaleResult({
    blocked: () => sharedHold || loadingProject || blockSharedChange(),
    result: () => upscaleResultView.getSnapshot().result,
    maxPixels,
    confirm: (message) => confirm(message),
    snapshot: documentState,
    newLayer,
    restore,
    remember,
    close: closeUpscale,
    say,
    status: (status) => upscaleFeedback.update({ status }),
  });
}
async function upscaleWithSeedVR2(input = image) {
  const settings = upscaleSettings.getSnapshot();
  await runSeedVR2Upscale(
    {
      image: input,
      hostname: location.hostname,
      available: settings.seedAvailable,
      resolution: settings.resolution,
      maximum: settings.maximum,
      half: settings.half,
    },
    upscaleJobs,
    {
      makeCanvas,
      fetch: (url, init) => fetch(url, init),
      headers: modelHeaders,
      encode: (canvas) => new Promise((resolve) => canvas.toBlob(resolve, 'image/png')),
      decode: (blob) => createImageBitmap(blob),
    },
  );
}
async function startUpscale() {
  if (sharedDocumentEdits.pending || !allowSharedTool('upscale')) return;
  const settings = upscaleSettings.getSnapshot();
  if (upscaleJobs.busy() || modelDownload || settings.startDisabled) return;
  discardUpscaleResult();
  let input = image;
  if (sharedEditor?.active) {
    const port = getPaintPort(document, 'shared-room-replacement');
    const checkpoint = port?.checkpoint();
    if (!checkpoint) {
      upscaleFeedback.update({ status: 'Wait for all shared changes to be confirmed before starting an upscale.' });
      return;
    }
    sharedUpscale = { port, checkpoint };
    input = copyRasterSurface(makeCanvas, image, image.width, image.height, true).canvas;
  }
  if (settings.model === 'seedvr2') {
    await upscaleWithSeedVR2(input);
    return;
  }
  const id = settings.model;
  const model = upscaleModels[id];
  void navigator.storage?.persist?.().catch(() => false);
  await runNeuralUpscale({ image: input, model, scale: Number(settings.factor), label: modelLabels[id] }, upscaleJobs, {
    refresh: refreshModelManager,
    model: (signal, progress) => getModelBytes(id, model, localModelStorage, signal, progress),
    runtime: getRuntimeFiles,
    downloadFeedback: modelDownloadFeedback,
    makeCanvas,
    imageData: (pixels, width, height) => new ImageData(pixels, width, height),
    worker: () => new Worker(new URL('./upscale-worker.js', location.href), { type: 'module' }),
  });
}
const upscaleActions = {
  setOption: (key, value) => {
    if (upscaleSettings.setField(key, value)) upscaleOptions();
  },
  downloadAll: () => prepareModels(Object.keys(upscaleModels)),
  cancelDownload: () => modelDownload?.abort(),
  persist: requestModelPersistence,
  deleteRuntime: deleteUpscaleRuntime,
  close: closeUpscale,
  compare: compareUpscale,
  save: saveUpscale,
  use: useUpscale,
  start: startUpscale,
};
const releaseNativeUpscaleActions = nativeUpscaleDialog
  ? bindNativeUpscaleActions($('upscaleForm'), upscaleActions)
  : () => {};
const exporter = createExportController({
  $,
  eventTarget: document,
  image,
  makeCanvas,
  maxPixels,
  busy: () => gesture || loadingProject,
  beforeOpen() {
    clonePointer = null;
    setAltHeld(false);
    refreshCloneIndicators();
  },
  say,
  saveBlob: downloadBlob,
});
const download = exporter.open;
function activateTool(id, focusCanvas) {
  choose(id);
  if (focusCanvas) stage.focus({ preventScroll: true });
  if (id === 'inpaint' && selected) openAi(true);
}
const nativePaletteStops = [];
for (const b of document.querySelectorAll('[data-tool]')) {
  const shortcut = Object.keys(toolShortcuts).find((key) => toolShortcuts[key] === b.dataset.tool);
  if (shortcut) b.setAttribute('aria-keyshortcuts', shortcut.toUpperCase());
  const click = (e) => activateTool(b.dataset.tool, e.detail > 0);
  b.addEventListener('click', click);
  nativePaletteStops.push(() => b.removeEventListener('click', click));
}
{
  const nativeUpscale = $('upscale');
  nativeUpscale.onclick = openUpscale;
  nativePaletteStops.push(() => {
    if (nativeUpscale.onclick === openUpscale) nativeUpscale.onclick = null;
  });
}
function releaseNativePalette() {
  for (const stop of nativePaletteStops.splice(0)) stop();
  cloneButton = null;
}
toolSettingsPort = bindToolSettings(document, refreshCloneIndicators, () => localStorage);
const releaseNativeFileCommands = bindFileCommands(
  {
    newButton: $('new'),
    openButton: $('open'),
    fileInput: $('file'),
    exportButton: $('save'),
    undoButton: $('undo'),
    redoButton: $('redo'),
  },
  { newImage, openFile, download, undo, redo },
);
function fitViewport() {
  if (!gesture && !touches.size) fit();
}
function zoomOut() {
  if (!touches.size) setZoom(zoom / 1.25);
}
function zoomIn() {
  if (!touches.size) setZoom(zoom * 1.25);
}
$('fit').title = 'Fit canvas to workspace';
const nativeViewportStops = [];
for (const [id, run] of Object.entries({
  fit: fitViewport,
  minus: zoomOut,
  plus: zoomIn,
  zoom: actualSize,
  wheelMode: toggleWheelMode,
})) {
  const button = $(id);
  button.onclick = run;
  nativeViewportStops.push(() => {
    if (button.onclick === run) button.onclick = null;
  });
}
function releaseNativeViewport() {
  for (const stop of nativeViewportStops.splice(0)) stop();
}
function updateWheelMode() {
  viewportCommandPort?.setView(zoom, wheelMode);
  if (viewportCommandPort?.isReactOwned()) return;
  $('wheelMode').textContent = wheelMode === 'zoom' ? 'Wheel: Zoom' : 'Wheel: Pan';
  $('wheelMode').setAttribute('aria-label', $('wheelMode').textContent + '. Click to change mode.');
  $('wheelMode').title =
    wheelMode === 'zoom'
      ? 'Mouse wheel zooms. Click for trackpad-style scrolling.'
      : 'Scroll to pan; Ctrl/Command + scroll zooms. Click for mouse wheel zoom.';
}
function toggleWheelMode() {
  wheelMode = wheelMode === 'zoom' ? 'pan' : 'zoom';
  wheelAxis = null;
  lastWheelAt = -Infinity;
  try {
    localStorage.setItem('paint-wheel-mode', wheelMode);
  } catch {
    // Preference is still applied for this session.
  }
  updateWheelMode();
}
updateWheelMode();
function toggleCloneSampling() {
  sampling = !sampling;
  updateGuide();
  say(sampling ? 'Click the image to set the clone source.' : 'Sampling cancelled.');
}
function changeSmartMethod(method) {
  if (smartPending) cancelSmart();
  else smartRecognition.reset();
  say(method === 'ai' ? 'AI mode: click a complex object.' : 'Fast mode: click text, a logo or an illustration.');
}
function selectSmartCoordinates() {
  const x = $('smartX'),
    y = $('smartY');
  if (!x.reportValidity() || !y.reportValidity()) return;
  smartSelect(
    { x: Number(advancedValue('smartX')), y: Number(advancedValue('smartY')) },
    advancedValue('selectionMode'),
  );
}
viewport.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    wheelNavigation(e, performance.now());
  },
  { passive: false },
);
viewport.addEventListener('dragover', (e) => e.preventDefault());
viewport.addEventListener('drop', (e) => {
  e.preventDefault();
  openFile(e.dataTransfer.files[0], true);
});
document.addEventListener('paste', (e) => {
  if (exporter.isOpen() || aiDialog.open || upscaleDialog.open || e.target.closest('input,textarea,[contenteditable]'))
    return;
  const file = [...e.clipboardData.files].find((f) => f.type.startsWith('image/'));
  if (file) {
    e.preventDefault();
    openFile(file, true);
  }
});
function refreshDragModifiers(e) {
  refreshGestureModifiers(gesture, e, point, refreshCloneIndicators, move);
}
const keyboardPorts = {
  blocked: (e) =>
    (aiDialog.open && (!aiFloating || aiDialog.contains(e.target))) ||
    upscaleDialog.open ||
    recentPanel.isOpen() ||
    Boolean(document.querySelector('[data-paint-modal]')),
  target(e) {
    const input = Boolean(e.target.closest('input,textarea,select,[contenteditable]'));
    return {
      input,
      editingText: Boolean(
        e.target.closest(
          'textarea,[contenteditable]:not([contenteditable="false"]),input:not([type]),input[type="text"],input[type="search"],input[type="email"],input[type="url"],input[type="tel"],input[type="password"],input[type="number"]',
        ),
      ),
      control: input || Boolean(e.target.closest('summary')),
      spaceControl: Boolean(e.target.closest('button,a')),
      canvas: e.target === stage,
      palette: Boolean(e.target.closest('.tools')),
    };
  },
  state: () => ({
    exporting: exporter.isOpen(),
    gesture: Boolean(gesture),
    touches: touches.size > 0,
    smartPending,
    space,
    modifiersHeld: altHeld || shiftHeld || commandHeld,
    floatingInpaint: tool === 'inpaint' && aiDialog.open && aiFloating,
  }),
  flushGesture: () => gestureQueue.flush(),
  syncModifiers,
  refreshDragModifiers,
  smart: smartKeyboard,
  transform: moveKeyboard,
  commands: {
    undo,
    redo,
    export: download,
    selectAll,
    clearMask,
    fit,
    actual: actualSize,
    zoomOut: () => setZoom(zoom * 0.8),
    zoomIn: () => setZoom(zoom * 1.25),
    cancelSmart,
    cancelNavigation,
    cancelInpaint: cancelAi,
    clearSampling() {
      sampling = false;
      updateGuide();
    },
    deleteSelection,
  },
  setSpace(held) {
    space = held;
    refreshModifierHints();
    refreshCloneIndicators();
  },
  scroll: (x, y) => viewportMotion.scroll(x, y),
  stopMotion: () => viewportMotion.stop(),
  shortcuts: toolShortcuts,
  choose,
};
document.addEventListener('keydown', (e) => routeKeyDown(e, keyboardPorts));
document.addEventListener('keyup', (e) => routeKeyUp(e, keyboardPorts));
window.addEventListener('blur', () => {
  cancelNavigation();
  space = false;
  shiftHeld = false;
  hoverLock.axis = null;
  commandHeld = false;
  clonePointer = null;
  setAltHeld(false);
  refreshModifierHints();
  refreshCloneIndicators();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    sharedPresence?.clear();
    viewportMotion.stop();
    if (!gesture) settleOpacity();
    void flushRecovery();
  } else refreshRecoveryDrafts().catch(recoveryError);
});
resetCanvas(960, 600);
ctx.fillStyle = '#fff';
ctx.fillRect(0, 0, image.width, image.height);
renderDocument();
renderLayers(true);
choose('brush');
const recoveryStartup = initRecovery();
fileCommandPort = publishFileCommandPort(
  document,
  {
    newImage,
    openPicker: () => $('file').click(),
    openFile,
    toggleRecent: recentPanel.toggle,
    isRecentOpen: recentPanel.isOpen,
    subscribeRecentOpen: recentPanel.subscribeOpen,
    download,
    undo,
    redo,
  },
  { canUndo: history.canUndo, canRedo: history.canRedo },
  releaseNativeFileCommands,
);
layerControlsPort = publishLayerControls(document, layerControls, layerControlState(), releaseNativeLayerControls);
aiDialog.publish(document, inpaintActions, aiFormState, () => {
  nativeAiEvents.abort();
  for (const [id, event] of [
    ['aiMode', 'onchange'],
    ['aiBlend', 'onchange'],
    ['aiPrompt', 'oninput'],
    ['aiCancel', 'onclick'],
    ['aiForm', 'onsubmit'],
  ]) {
    const node = nativeAiDialog?.querySelector('#' + id);
    if (node) node[event] = null;
  }
  nativeAiDialog = null;
});
upscaleDialog.publish(
  document,
  closeUpscale,
  upscaleActions,
  { ...modelView, activate: modelAction },
  upscaleFeedback,
  upscaleSettings,
  upscaleResultView,
  () => {
    releaseNativeUpscaleActions();
    nativeUpscaleEvents.abort();
    nativeUpscaleDialog = null;
  },
);
toolPalettePort = publishToolPalette(
  document,
  { activate: activateTool, upscale: openUpscale },
  tool,
  releaseNativePalette,
);
advancedSettingsPort.publish();
propertyActionsPort.publish({
  addGuide: addManualGuide,
  clearGuides: clearManualGuides,
  sample: toggleCloneSampling,
  smartSelectPoint: selectSmartCoordinates,
  projectSave: saveProject,
  layerImport: () => $('layerFile').click(),
  projectOpen: () => $('projectFile').click(),
  liftCopy: () => liftSelection(false),
  liftCut: () => liftSelection(true),
  editText: () => editText(false),
  inpaintOpen: () => openAi(true),
  inpaintClear: () => clearMask(),
  aiFillSelection: () => openAi(),
  all: selectAll,
  invert: invert,
  centerMoveLayer: centerMoveLayer,
  smartCancel: cancelSmart,
  deselect: clearMask,
  clear: deleteSelection,
});
propertyPresentation.publish(document);
editorStatus.publish(document);
viewportCommandPort = publishViewportPort(
  document,
  { fit: fitViewport, zoomIn, zoomOut, actualSize, toggleWheelMode },
  zoom,
  wheelMode,
  releaseNativeViewport,
);
sharedEditor = createSharedEditorBinding({
  ready: () => recoveryStartup,
  busy: () =>
    Boolean(
      gesture ||
      touches.size ||
      loadingProject ||
      sharedHold ||
      opacityTransaction.pending ||
      smartPending ||
      aiRequest ||
      (sharedDocumentEdits.pending && !sharedDocumentEdits.committing),
    ),
  canAttach: () =>
    !aiDialog.open && !upscaleDialog.open && !exporter.isOpen() && (!hasUnsavedChanges() || recoveryIsCurrent()),
  async prepareLocal() {
    if (hasUnsavedChanges() && !recoveryIsCurrent()) {
      await flushRecovery(true);
      if (hasUnsavedChanges() && !recoveryIsCurrent())
        throw new Error('Save your local project before joining. Its recovery checkpoint could not be saved.');
    }
  },
  exportProject() {
    if (!saveProject()) throw new Error('Could not export the shared project.');
  },
  prepare: (shared) => prepareSharedSurface(shared, newLayer, blendModes, { makeCanvas, rasterTransforms }),
  capture: () => ({
    state: documentState(),
    tool,
    lastNonMoveTool,
    zoom,
    viewX,
    viewY,
    fitMode,
    selected,
    selectionBounds,
    selection: selected ? mc.getImageData(0, 0, mask.width, mask.height) : null,
    source,
    sampling,
    smartSelectionLayer,
    smartPickedLayer,
  }),
  enter(state) {
    autosave.cancel();
    documentRevisions.reset();
    clearMask();
    resetCloneState();
    setAltHeld(false);
    altReturnTool = null;
    restore(state);
    choose(sharedEditor.access('brush').allowed ? 'brush' : 'hand');
    recoveryStatus('Shared artwork is separate from local project recovery. Export a project copy to keep it.');
  },
  restore(local) {
    sharedPresence?.clear();
    documentRevisions.reset();
    clearMask();
    restore(local.state);
    ({
      zoom,
      viewX,
      viewY,
      fitMode,
      lastNonMoveTool,
      selected,
      selectionBounds,
      source,
      sampling,
      smartSelectionLayer,
      smartPickedLayer,
    } = local);
    if (local.selection) mc.putImageData(local.selection, 0, 0);
    choose(local.tool);
    sampling = local.sampling;
    lastNonMoveTool = local.lastNonMoveTool;
    refreshCloneIndicators();
    scheduleView();
    renderOverlay();
    refreshDirtyState();
    recoveryStatus('Local project restored with its edit history.');
    stage.focus({ preventScroll: true });
  },
  apply(updates) {
    const projected = projectRasterLayers(layers, updates, image.width, image.height, makeCanvas, retainedBounds);
    if (!projected.dirty) return;
    layers = projected.layers;
    bindActive();
    documentRevisions.advance();
    renderDocument(projected.dirty);
    renderLayers();
    renderOverlay();
  },
  replaceDocument(state) {
    const key = activeLayer()?.layerKey;
    const ids = new Map(layers.map((item) => [item.layerKey, item.id]));
    state.layers = state.layers.map((item) => ({ ...item, id: ids.get(item.layerKey) ?? item.id }));
    state.activeId = state.layers.find((item) => item.layerKey === key)?.id ?? state.layers.at(-1).id;
    const view = { zoom, viewX, viewY, fitMode };
    restore(state);
    ({ zoom, viewX, viewY, fitMode } = view);
    documentRevisions.advance();
    scheduleView();
  },
  updateLayers(metadata) {
    const next = projectSharedLayerMetadata(layers, metadata, blendModes);
    if (next === layers) return;
    layers = next;
    bindActive();
    documentRevisions.advance();
    renderDocument();
    renderLayers();
    renderOverlay();
    updateGuide();
  },
  cancelRestrictedGesture(metadata) {
    const item = activeLayer();
    const next = metadata.find((layer) => layer.id === item.layerKey);
    if (next && !((next.locked && !item.locked) || (!next.visible && item.visible))) return;
    if (opacityTransaction.pending) discardSharedOpacity();
    if (gesture && gesture.kind !== 'pan') {
      cancelNavigation();
      say('The layer became locked or hidden. The unfinished stroke was canceled.');
    }
  },
  cancel() {
    discardSharedOpacity();
    cancelNavigation();
    if (!sharedDocumentEdits.committing) {
      aiRequest?.abort();
      sharedDocumentEdits.cancel();
    }
  },
  refresh() {
    if (sharedEditor.active && opacityTransaction.pending && !sharedEditor.access('brush').allowed)
      discardSharedOpacity();
    if (sharedEditor.active && !sharedEditor.access(tool).allowed) {
      discardSharedOpacity();
      if (gesture) cancelNavigation();
      if (!sharedDocumentEdits.starting && !sharedDocumentEdits.pending) {
        setAltHeld(false);
        altReturnTool = null;
        choose('hand');
      }
    }
    refreshHistory();
    renderLayers();
    updateGuide();
  },
});
registerPaintPort(document, 'collaboration-editor', sharedEditor.port);
sharedPresence = createSharedPresenceSurface({
  viewport,
  view: () => ({ x: viewX, y: viewY, zoom, width: image.width, height: image.height }),
  request: requestAnimationFrame,
  cancel: cancelAnimationFrame,
});
registerPaintPort(document, 'collaboration-presence', sharedPresence.port);
registerPaintPort(
  document,
  'sharing-source',
  createShareSource({
    busy: sharedEditor.port.busy,
    local: () => !sharedEditor.active,
    revision: () => documentRevisions.revision,
    settle: settleOpacity,
    id: () => crypto.randomUUID(),
    summary: () => ({
      name: projectName,
      width: image.width,
      height: image.height,
      layers: layers.length,
      ...sharedSourceSummary(documentState(), rasterTransforms),
    }),
    capture: () => captureSharedSource(documentState(), rasterTransforms),
    captureCurrent() {
      if (
        !sharedEditor.active ||
        (!sharedHold && (sharedEditor.port.busy() || !sharedEditor.commands.document?.access('result').allowed))
      )
        throw new Error('Finish the current edit before capturing the shared project.');
      return captureSharedSource(documentState(), rasterTransforms);
    },
    hold(recovery = false) {
      if (
        !sharedEditor.active ||
        sharedHold ||
        sharedEditor.port.busy() ||
        sharedDocumentEdits.pending ||
        (!recovery && !sharedEditor.commands.document?.access('result').allowed)
      )
        throw new Error('Finish the current edit before changing the shared generation.');
      sharedHold = true;
      loadingProject = true;
      refreshHistory();
      renderLayers();
      let held = true;
      return () => {
        if (!held) return;
        held = false;
        sharedHold = false;
        loadingProject = false;
        refreshHistory();
        renderLayers();
        sharedEditor.flush();
      };
    },
  }),
);
