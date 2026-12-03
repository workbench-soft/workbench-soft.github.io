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
import { createRecentPanel } from './modules/recent-panel.js';
import { createRecoveryView } from './modules/recovery-view.js';
import { flood } from './modules/flood-fill.js';
import { fillPatch, sampledColor } from './modules/paint-fill.js';
import { upscaleModels, runtimeFiles, modelHeaders, modelLabels } from './modules/model-config.js';
import { createModelStore } from './modules/model-store.js';
import { pixelBounds, createLayerBoundsCache } from './modules/pixel-bounds.js';
import { previewSelectionResize } from './modules/selection-resize.js';
import { snapBounds, snapTargets } from './modules/smart-snap.js';
import { createAlignmentOverlay } from './modules/alignment-overlay.js';
import { createManualGuides } from './modules/manual-guides.js';
import { validText } from './modules/text-metadata.js';
import { createTextBoundsCache, textFont } from './modules/text-bounds.js';
import { encodeProject } from './modules/project-format.js';
import { copyRasterSurface } from './modules/raster-surface.js';
import { createDocumentRevisions, createLayerFactory, hasLayerRoom } from './modules/document-model.js';
import { createHistory } from './modules/history.js';
import { trimHistory } from './modules/history-budget.js';
import { pickMoveLayer, transformText } from './modules/layer-transform.js';
import { objectAtPoint, sourceForObject } from './modules/smart-object-layers.js';
import { transformGeometry } from './modules/transform-geometry.js';
import { translationRegion } from './modules/transform-region.js';
import { createRasterTransformCache, composeAffine } from './modules/raster-transform-source.js';
import { keyboardTransform } from './modules/keyboard-transform.js';
import { drawRasterTransform } from './modules/raster-transform.js';
import { toolShortcuts, toolStatus, canvasLabel } from './modules/tool-presentation.js';
import { strokeRegion, unionRegion } from './modules/dirty-region.js';
import { publishRasterCommits } from './modules/raster-commit-port.js';
import { paintFeatheredSegment } from './modules/brush-feather.js';
import { strokePressure, pressureSegments } from './modules/stroke-pressure.js';
import { createGestureQueue } from './modules/gesture-queue.js';
import { projectHoverPoint, offsetPoint, hasPointerOffset } from './modules/axis-hover.js';
import {
  directionalPoint as projectDirection,
  incrementalDrag,
  initializeDragModifiers as initializeGestureModifiers,
  refreshDragModifiers as refreshGestureModifiers,
} from './modules/gesture-modifiers.js';
import { aiSelectionBounds, samePixels, blendMaskedPixel } from './modules/pixel-blending.js';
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
import { upscalePlan } from './modules/upscale-plan.js';
import { extendTransparentRgb } from './modules/upscale-alpha.js';
import { historyShortcut } from './modules/history-shortcut.js';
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
import { extractSmartObject } from './modules/smart-object-extraction.js';
import { createLayerList } from './modules/layer-list.js';
import { renderLayersToCanvas } from './modules/layer-compositor.js';
import { createStrokeCompositor } from './modules/stroke-compositor.js';
import { selectionPath, shape } from './modules/drawing-paths.js';
import { createCloneStamp } from './modules/clone-stamp.js';
import { createPropertyPresentation } from './modules/property-presentation.js';
import { renderNativePropertyPresentation } from './modules/native-property-presentation.js';
import { createViewportMotion } from './modules/viewport-motion.js';
import {
  constrainViewport,
  zoomViewport,
  fitViewportGeometry,
  imagePoint,
  measurePinch,
} from './modules/viewport-geometry.js';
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
import { createEditorStatus } from './modules/editor-status.js';
const $ = (id) => document.getElementById(id);
const editorStatus = createEditorStatus((id, message) => {
  $(id).textContent = message;
});
const propertyPresentation = createPropertyPresentation((state, previous) =>
  renderNativePropertyPresentation(document, state, previous),
);
let fileCommandPort, viewportCommandPort, layerControlsPort, toolPalettePort;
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
let smartWorker = null;
let smartRequest = 0;
let smartImageVersion = 0;
let smartTimeout = 0;
let smartSentKey = null;
let smartPending = false;
let smartKeyboardPoint = null;
let tool = 'brush',
  zoom = 1,
  viewX = 0,
  viewY = 0,
  viewFrame = 0,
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
    panTo(x + dx, y + dy, !gesture && !touchNavigation);
    return { x: viewX - x, y: viewY - y };
  },
});
document.addEventListener('pointerdown', () => viewportMotion.stop(), true);
let lastNonMoveTool = 'brush';
let altReturnTool = null;
let smartSelectionLayer = null;
let smartPickedLayer = null;
const hoverLock = { axis: null };
const touches = new Map();
const history = createHistory();
const resizeHistory = history.resized;
let pinch = null;
let touchNavigation = false;
let pendingTouch = null;
let viewportWidth = 0;
let viewportHeight = 0;
let renderedZoom = 0;
let renderedWidth = 0;
let renderedHeight = 0;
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
let opacityEdit = null,
  loadingProject = false;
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
const canEdit = () => activeLayer()?.visible && !activeLayer().locked;
function newLayer(name, w = image.width, h = image.height) {
  return layerFactory.create(name, w, h);
}
const unsavedProject = createUnsavedProjectGuard({
  getRevision: () => documentRevisions.revision,
  isOpacityDirty: () => {
    const previous = opacityEdit?.layers.find((item) => item.id === activeId);
    return !!(previous && previous.opacity !== activeLayer().opacity);
  },
  hasOriginal: () => !!originalState,
  isRecoveryReady: () => recoveryReady,
  isRecoveryCurrent: () => recoveryIsCurrent(),
  isRecoveryEnabled: () => recoveryView.getSnapshot().enabled,
  hasPendingOpacity: () => !!opacityEdit,
  settleOpacity,
  flushRecovery: () => flushRecovery(true),
  confirm: (message) => confirm(message),
});
const { hasUnsavedChanges, confirmDiscard } = unsavedProject;
function warnBeforeUnload(event) {
  if (!unsavedProject.shouldWarnBeforeUnload()) return;
  event.preventDefault();
  event.returnValue = '';
}
function refreshDirtyState() {
  const dirty = hasUnsavedChanges();
  document.title = (dirty ? '* ' : '') + 'Paint — Workbench Soft';
  setPropertyButton('projectSave', { title: dirty ? 'Save unsaved editable project' : 'Save editable project' });
  if (unsavedProject.needsUnloadListener()) window.addEventListener('beforeunload', warnBeforeUnload);
  else window.removeEventListener('beforeunload', warnBeforeUnload);
  scheduleRecovery();
}
function markSaved() {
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
function currentLayerPixels() {
  const surfaces = new Set(
    layers.flatMap((item) => [item.canvas, rasterTransforms.retained(item.canvas)].filter(Boolean)),
  );
  return [...surfaces].reduce((sum, surface) => sum + surface.width * surface.height, 0);
}
function layerRoom() {
  if (
    !hasLayerRoom(layers.length, image.width, image.height, maxLayers, maxLayerPixels) ||
    currentLayerPixels() + image.width * image.height > maxLayerPixels
  ) {
    say('Layer limit reached for this canvas size.');
    return false;
  }
  return true;
}
function settleOpacity() {
  if (!opacityEdit) return;
  const before = opacityEdit;
  opacityEdit = null;
  const previous = before.layers.find((item) => item.id === activeId);
  if (previous && previous.opacity !== activeLayer().opacity) remember(before);
  else refreshDirtyState();
}
function changeLayers(action) {
  if (gesture || loadingProject) return;
  settleOpacity();
  const before = documentState();
  if (action() === false) return;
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
  if (gesture || loadingProject || !layers.some((item) => item.id === id)) return;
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
  changeLayers(() => {
    const next = reorderLayer(layers, id, targetId);
    if (!next) return false;
    layers = next;
  });
}
function renameLayer() {
  if (gesture || loadingProject) return;
  const layer = activeLayer();
  const generation = documentRevisions.generation;
  requestLayerName(document, layer.name, (value) => {
    const name = normalizeLayerName(value);
    if (!name || generation !== documentRevisions.generation) return;
    changeLayers(() => {
      const current = layers.find((item) => item.id === layer.id);
      if (!current || current.name === name) return false;
      layers = patchLayer(layers, layer.id, { name });
    });
  });
}
const layerActions = {
  busy: () => Boolean(gesture || loadingProject),
  select: selectLayer,
  move: moveLayer,
  rename: (id) => {
    if (gesture || loadingProject) return;
    selectLayer(id);
    renameLayer();
  },
  toggle: (id, property) =>
    changeLayers(() => {
      layers = toggleLayer(layers, id, property);
    }),
};
let renderLayerList = createLayerList($('layerList'), layerActions);
const layerPort = publishLayerPort(document, layerActions, () => {
  renderLayerList = null;
});
function layerControlState() {
  const item = activeLayer();
  return {
    blend: item.blend,
    opacity: Math.round(item.opacity * 100),
    canDelete: layers.length > 1 && !item.locked,
    canMerge: canMergeDown(layers, activeId, retainedBounds),
    canMoveUp: layers.at(-1).id !== activeId,
    canMoveDown: layers[0].id !== activeId,
  };
}
function refreshLayerControls() {
  const state = layerControlState();
  layerControlsPort?.update(state);
  if (layerControlsPort?.isReactOwned()) return;
  $('layerBlend').value = state.blend;
  $('layerOpacity').value = state.opacity;
  $('layerOpacityValue').textContent = state.opacity + '%';
  $('layerDelete').disabled = !state.canDelete;
  $('layerMerge').disabled = !state.canMerge;
  $('layerUp').disabled = !state.canMoveUp;
  $('layerDown').disabled = !state.canMoveDown;
}
function renderLayers(refreshActive = false) {
  if (refreshActive) layerBounds.invalidate(activeLayer().canvas);
  renderLayerList?.(layers, activeId, refreshActive);
  layerPort.update(layers, activeId, refreshActive);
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
  });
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
    }),
  layerRename: renameLayer,
  layerMerge: () =>
    changeLayers(() => {
      const merged = mergeDown(layers, activeId, makeCanvas, retainedBounds);
      if (!merged) return false;
      layers = merged.layers;
      activeId = merged.activeId;
      say('Layers merged. Undo restores both original layers.');
    }),
  layerDelete: () =>
    changeLayers(() => {
      const next = deleteLayer(layers, activeId);
      if (!next) return false;
      layers = next.layers;
      activeId = next.activeId;
    }),
  layerUp: () => moveLayer(activeId, layers[layers.findIndex((l) => l.id === activeId) + 1]?.id),
  layerDown: () => moveLayer(activeId, layers[layers.findIndex((l) => l.id === activeId) - 1]?.id),
};
function setLayerBlend(blend) {
  if (blendModes.has(blend)) changeLayers(() => replaceActive({ blend }));
}
function setLayerOpacity(percent) {
  if (gesture || loadingProject || !Number.isFinite(percent)) return;
  opacityEdit ||= documentState();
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
  if (gesture || loadingProject) return;
  settleOpacity();
  try {
    const payload = encodeProject(image.width, image.height, layers, activeId, rasterTransforms);
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'artwork.paint.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    markSaved();
    say('Layered project saved.');
  } catch {
    say('Could not save the layered project.');
  }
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
    enabled: recoveryView.getSnapshot().enabled,
    ready: recoveryReady,
    gesture,
    loading: loadingProject,
    opacityEdit,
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
    if (autosave.current() && !opacityEdit) window.removeEventListener('beforeunload', warnBeforeUnload);
  },
});
const recoveryIsCurrent = autosave.current;
const scheduleRecovery = autosave.schedule;
const flushRecovery = autosave.flush;
function startRecent(name) {
  projectName = name || 'Untitled';
  originalState = documentState();
  autosave.reset();
  recoveryView.update({ canReset: true });
  refreshDirtyState();
}
async function initRecovery() {
  try {
    recoveryView.update({ enabled: localStorage.getItem('paint-local-recovery') !== 'off' });
  } catch {
    // Browser preferences may be blocked while IndexedDB is available.
  }
  try {
    recoveryDb = await openRecoveryDatabase(() => {
      recoveryReady = false;
      recoveryError();
    });
    recoveryReady = true;
    const count = await refreshRecoveryDrafts();
    let previousId;
    try {
      previousId = sessionStorage.getItem('paint-recent-project');
    } catch {
      // Session restoration is optional.
    }
    if (previousId && !originalState && !gesture && !loadingProject && recentPanel.has(previousId)) {
      await openProject(null, previousId);
    }
    if (!originalState)
      recoveryStatus(count ? 'Select a recent file to continue editing.' : 'Projects stay in this browser.');
    scheduleRecovery();
  } catch {
    recoveryError();
  }
}
function setRecoveryEnabled(enabled) {
  recoveryView.update({ enabled });
  try {
    localStorage.setItem('paint-local-recovery', enabled ? 'on' : 'off');
  } catch {
    // The setting still applies for this tab.
  }
  if (enabled) {
    if (recoveryIsCurrent()) recoveryStatus('Saved locally: ' + projectName + '. Original and undo/redo retained.');
    else scheduleRecovery();
  } else {
    autosave.cancel();
    recoveryStatus('Autosave paused. Existing recent projects are retained.');
  }
}
function resetOriginal() {
  if (!originalState || gesture || loadingProject) return;
  settleOpacity();
  if (!confirm('Revert to the original? You can undo this action.')) return;
  const before = documentState();
  restore(originalState);
  clearMask();
  remember(before);
  recentPanel.dismiss();
  say('Reverted to original. Undo restores your edits.');
  void flushRecovery();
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
  if (gesture || loadingProject) return;
  loadingProject = true;
  try {
    if (file && file.size > 200 * 1024 * 1024) throw Error('Project is too large.');
    const record = draftId ? await recoveryRequest('readonly', (store) => store.get(draftId)) : null;
    const project = draftId ? record?.project : JSON.parse(await file.text());
    const pixels = new Map();
    const current = await decodeRecoveryState(project, draftId, pixels);
    const baseline = record?.baseline ? await decodeRecoveryState(record.baseline, draftId, pixels) : current;
    const past = [];
    const next = [];
    for (const entry of (record?.undo || []).slice(-25)) past.push(await decodeRecoveryState(entry, draftId, pixels));
    for (const entry of (record?.redo || []).slice(-25)) next.push(await decodeRecoveryState(entry, draftId, pixels));
    if (!(await confirmDiscard('Open project? Unsaved changes will be lost.'))) return;
    resetCanvas(current.width, current.height);
    restore(current);
    originalState = baseline;
    history.replace(past, next);
    projectName = record?.name || file?.name || 'Recovered artwork';
    if (draftId) {
      recoveryId = draftId;
      if (record.baseline) {
        autosave.mark(current, past, next);
        recoveryStatus('Saved locally: ' + projectName + '. Original and undo/redo retained.');
      }
    }
    recoveryView.update({ canReset: true });
    markSaved();
    refreshHistory();
    await refreshRecoveryDrafts();
    say(
      draftId
        ? record.baseline
          ? 'Recent project opened with its edit history.'
          : 'Legacy draft opened. Its recovered state is the new original.'
        : 'Layered project opened.',
    );
    return true;
  } catch (err) {
    say(err.message || 'Could not open project.');
    if (draftId && recentPanel.isOpen()) throw err;
  } finally {
    loadingProject = false;
    scheduleRecovery();
  }
}
function refreshHistory() {
  const { canUndo, canRedo } = history;
  fileCommandPort?.setHistory(canUndo, canRedo);
  if (!fileCommandPort?.isReactOwned()) updateHistoryButtons($('undo'), $('redo'), canUndo, canRedo);
}
function capture() {
  return ctx.getImageData(0, 0, image.width, image.height);
}
function remember(before) {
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
  autosave.reset();
  recoveryId = makeProjectId();
  originalState = null;
  projectName = 'Untitled';
  recoveryView.update({ canReset: false });
  documentRevisions.reset();
  for (const c of [image, overlay, layer, mask, snapshot]) {
    c.width = w;
    c.height = h;
  }
  opacityEdit = null;
  layers = [newLayer('Background')];
  activeId = layers[0].id;
  bindActive();
  selected = false;
  selectionBounds = null;
  smartSelectionLayer = null;
  smartPickedLayer = null;
  source = null;
  sampling = false;
  updateGuide();
  history.reset();
  refreshHistory();
  markSaved();
  renderDocument();
  renderLayers();
  renderOverlay();
  fit();
}
function restore(state) {
  const sizeChanged = image.width !== state.width || image.height !== state.height;
  if (sizeChanged) {
    for (const c of [image, overlay, layer, mask, snapshot]) {
      c.width = state.width;
      c.height = state.height;
    }
    selected = false;
    selectionBounds = null;
    smartSelectionLayer = null;
    smartPickedLayer = null;
  }
  smartPickedLayer = null;
  documentRevisions.restore(state.revision);
  layers = state.layers.slice();
  for (const item of layers) {
    if (item.text) {
      textBounds.remember(item.canvas, item.text);
      layerBounds.invalidate(item.canvas);
    }
  }
  activeId = state.activeId;
  bindActive();
  source = null;
  sampling = false;
  updateGuide();
  renderDocument();
  renderLayers();
  if (tool === 'transform') transformBounds = layerBounds.get(activeLayer().canvas);
  renderOverlay();
  if (sizeChanged) fit();
  refreshDirtyState();
}
function undo() {
  if (gesture || loadingProject) return;
  settleOpacity();
  const change = history.undo(documentState);
  if (!change) return;
  restore(change.state);
  if (change.clearMask) clearMask();
  refreshHistory();
}
function redo() {
  if (gesture || loadingProject) return;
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
  viewFrame = 0;
  const sizeChanged = renderedWidth !== image.width || renderedHeight !== image.height;
  if (sizeChanged) {
    $('rasterSurface').style.width = image.width + 'px';
    $('rasterSurface').style.height = image.height + 'px';
    editorStatus.set('dimensions', image.width + ' × ' + image.height + ' px');
    renderedWidth = image.width;
    renderedHeight = image.height;
  }
  if (renderedZoom !== zoom || sizeChanged) {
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
    renderedZoom = zoom;
  }
  stage.style.transform = 'translate3d(' + viewX + 'px, ' + viewY + 'px, 0)';
  refreshSmartCursor();
  refreshCloneIndicators();
  refreshSelectionHandles();
  refreshTransformFrame();
  alignment.rulers(advancedValue('rulersEnabled'), viewX, viewY, zoom, image.width, image.height);
  alignment.guides(advancedValue('guidesEnabled') ? gesture?.snapGuides : null, zoom);
  manualGuides.render();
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
  if (!viewFrame) viewFrame = requestAnimationFrame(paintView);
}
function flushView() {
  if (viewFrame) cancelAnimationFrame(viewFrame);
  paintView();
}
function setZoom(z, anchor = viewCenter(), destination = anchor) {
  if (gesture || (touchNavigation && !pinch) || !Number.isFinite(z)) return;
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
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewportHeight : 1;
  const dx = e.deltaX * unit,
    dy = e.deltaY * unit;
  const modified = e.ctrlKey || e.metaKey;
  if (now - lastWheelAt > 180) wheelAxis = Math.abs(dx) > Math.abs(dy) ? 'pan' : 'zoom';
  lastWheelAt = now;
  if (!modified && (wheelMode === 'pan' || e.shiftKey || wheelAxis === 'pan')) {
    viewportMotion.scroll(-(e.shiftKey ? dx || dy : dx), -(e.shiftKey ? 0 : dy));
  } else {
    const delta = Math.max(-240, Math.min(240, dy));
    const sensitivity = modified ? 0.004 : 0.002;
    setZoom(zoom * Math.exp(-delta * sensitivity), localPoint(e));
  }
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
  const panning = space || gesture?.kind === 'pan' || touchNavigation;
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
  const moving = gesture?.kind === 'pan' || touchNavigation;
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
  if (!gesture && (['clone', 'inpaint'].includes(tool) || shiftHeld || hoverLock.axis)) scheduleHoverRefresh();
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
  selected = false;
  selectionBounds = null;
  smartSelectionLayer = null;
  smartPickedLayer = null;
  renderOverlay();
}
function selectionFeatherRadius() {
  return Math.max(0, Math.min(64, Math.round(Number(advancedValue('selectionFeather')) || 0)));
}
function applySelection(draw, mode, radius = 0) {
  smartSelectionLayer = null;
  smartPickedLayer = null;
  smartRequest++;
  if (smartPending) finishSmart('Recognition cancelled.');
  mc.save();
  if (mode === 'replace') mc.clearRect(0, 0, mask.width, mask.height);
  mc.globalCompositeOperation = mode === 'subtract' ? 'destination-out' : 'source-over';
  if (radius > 0) {
    // Feather each new operand, not the accumulated mask: existing coverage stays intact.
    const operand = makeCanvas();
    operand.width = mask.width;
    operand.height = mask.height;
    draw(operand.getContext('2d'));
    mc.drawImage(featherMask(operand, radius), 0, 0);
  } else draw(mc);
  mc.restore();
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
  selectionBounds = null;
  if (!selected) return;
  selectionBounds = pixelBounds(mask);
  selected = Boolean(selectionBounds);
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
    touchNavigation ||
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
  const b = selectionBounds;
  const pixels = makeCanvas();
  const stencil = makeCanvas();
  for (const c of [pixels, stencil]) {
    c.width = b.w;
    c.height = b.h;
  }
  stencil.getContext('2d').drawImage(mask, -b.x, -b.y);
  const pc = pixels.getContext('2d');
  pc.drawImage(activeLayer().canvas, -b.x, -b.y);
  pc.globalCompositeOperation = 'destination-in';
  pc.drawImage(stencil, 0, 0);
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
  });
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
  const offCanvas = b && (b.x + b.w <= 0 || b.y + b.h <= 0 || b.x >= image.width || b.y >= image.height);
  frame.toggleAttribute('data-offcanvas', Boolean(offCanvas));
  setPropertyButton('centerMoveLayer', { disabled: !b || !canEdit() || selected || Boolean(gesture) });
  frame.hidden = (!picked && tool !== 'transform') || !b || touchNavigation;
  if (frame.hidden) return;
  frame.style.left = b.x * zoom + 'px';
  frame.style.top = b.y * zoom + 'px';
  frame.style.width = b.w * zoom + 'px';
  frame.style.height = b.h * zoom + 'px';
  frame.style.transform = 'rotate(' + (gesture?.kind === 'transform' ? gesture.angle || 0 : 0) + 'rad)';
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
function smartKeyboard(e) {
  if (tool !== 'smart' || e.target !== stage || e.ctrlKey || e.metaKey || space || gesture || touches.size) {
    return false;
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) return false;
  e.preventDefault();
  const p = smartKeyboardPoint || { x: Math.floor(image.width / 2), y: Math.floor(image.height / 2) };
  const step = e.shiftKey ? 1 : Math.max(1, Math.round(12 / zoom));
  const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
  const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
  p.x = Math.max(0, Math.min(image.width - 1, p.x + dx));
  p.y = Math.max(0, Math.min(image.height - 1, p.y + dy));
  smartKeyboardPoint = p;
  setAdvancedField('smartX', { value: String(p.x) });
  setAdvancedField('smartY', { value: String(p.y) });
  refreshSmartCursor();
  if (e.key === 'Enter') {
    if (!e.repeat) smartSelect(p, maskMode(e));
  } else {
    say('Target: ' + p.x + ', ' + p.y + ' pixels. Enter selects.');
    const sx = viewX + p.x * zoom,
      sy = viewY + p.y * zoom;
    if (sx < 16 || sx > viewportWidth - 16 || sy < 16 || sy > viewportHeight - 16) {
      panTo(viewportWidth / 2 - p.x * zoom, viewportHeight / 2 - p.y * zoom);
    }
  }
  return true;
}
function finishSmart(message) {
  clearTimeout(smartTimeout);
  smartPending = false;
  if (document.activeElement === $('smartCancel')) {
    (tool === 'smart' ? $('smartSelectPoint') : stage).focus();
  }
  setPropertyButton('smartCancel', { disabled: true });
  propertyPresentation.setSmartProgress(message);
}
function cancelSmart() {
  smartRequest++;
  smartWorker?.terminate();
  smartWorker = null;
  smartSentKey = null;
  finishSmart('Recognition cancelled.');
  say('Recognition cancelled. Previous selection preserved.');
}
function selectExistingSmartObject(p) {
  const hit = objectAtPoint(layers, p.x, p.y, (canvas) => layerBounds.get(canvas));
  if (hit) {
    clearMask();
    selectLayer(hit.id);
    smartPickedLayer = hit.id;
    smartKeyboardPoint = { x: Math.floor(p.x), y: Math.floor(p.y) };
    setAdvancedField('smartX', { value: String(smartKeyboardPoint.x) });
    setAdvancedField('smartY', { value: String(smartKeyboardPoint.y) });
    refreshSmartCursor();
    refreshTransformFrame();
    const message = hit.locked
      ? 'Object layer selected. Unlock it to move.'
      : 'Existing object selected. Press V or hold Alt and drag.';
    propertyPresentation.setSmartProgress(message);
    say(message);
    return true;
  }
  const base = sourceForObject(layers, activeLayer());
  if (base) selectLayer(base.id);
  return false;
}
function smartSelect(p, mode) {
  const w = image.width,
    h = image.height;
  if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < 0 || p.y < 0 || p.x >= w || p.y >= h) {
    say('Choose coordinates inside the image.');
    return;
  }
  if (mode === 'replace' && selectExistingSmartObject(p)) return;
  if (!canEdit()) {
    say('Select a visible, unlocked layer first.');
    return;
  }
  setAdvancedField('smartX', { value: String(Math.floor(p.x)) });
  setAdvancedField('smartY', { value: String(Math.floor(p.y)) });
  smartKeyboardPoint = { x: Math.floor(p.x), y: Math.floor(p.y) };
  refreshSmartCursor();
  const radius = selectionFeatherRadius();
  const id = ++smartRequest;
  const version = smartImageVersion;
  const layerId = activeId;
  const key = version + ':' + layerId;
  const valid = () =>
    id === smartRequest &&
    version === smartImageVersion &&
    layerId === activeId &&
    ['smart', 'transform'].includes(tool) &&
    !gesture;
  const scale = Math.min(1, 1024 / Math.max(w, h));
  const pw = Math.max(1, Math.round(w * scale));
  const ph = Math.max(1, Math.round(h * scale));
  const x = Math.min(pw - 1, Math.floor((p.x * pw) / w));
  const y = Math.min(ph - 1, Math.floor((p.y * ph) / h));
  function failed(message) {
    smartWorker?.terminate();
    smartWorker = null;
    smartSentKey = null;
    if (valid()) {
      finishSmart('Recognition failed. Retry or use Magic Wand.');
      say('Smart selection unavailable: ' + message + ' You can retry or use Magic Wand.');
    }
  }
  try {
    if (!smartWorker) {
      smartWorker = new Worker(new URL('./smart-selection-worker.js', location.href), { type: 'module' });
    }
    smartWorker.onerror = (event) => {
      event.preventDefault();
      failed(event.message || 'Could not load the local AI model.');
    };
    smartWorker.onmessage = ({ data }) => {
      if (data.id !== id || !valid()) return;
      if (data.phase) {
        const phases = {
          loading: 'Loading local AI model…',
          encoding: 'Analyzing image…',
          decoding: 'Finding object outline…',
        };
        const message = phases[data.phase];
        if (message) {
          propertyPresentation.setSmartProgress(message);
          say(message);
        }
        return;
      }
      if (data.error) {
        smartSentKey = null;
        finishSmart('Recognition failed. Try again.');
        say('Smart selection: ' + data.error + ' Try again or use Magic Wand.');
        return;
      }
      if (data.w !== pw || data.h !== ph || data.mask?.length !== pw * ph) {
        failed('Unexpected mask size.');
        return;
      }
      const preview = makeCanvas();
      preview.width = pw;
      preview.height = ph;
      const pc = preview.getContext('2d');
      const pixels = pc.createImageData(pw, ph);
      for (let i = 0; i < data.mask.length; i++) pixels.data[i * 4 + 3] = data.mask[i];
      pc.putImageData(pixels, 0, 0);
      finishSmart('Object selected.');
      applySelection((c) => c.drawImage(preview, 0, 0, w, h), mode, radius);
      // Edge refinement may expand a recognition mask. Never expand a user-combined mask.
      smartSelectionLayer = selected && mode === 'replace' && radius === 0 ? activeId : null;
      say(
        selected
          ? data.fallback
            ? 'Object selected using fast recognition. AI unavailable. Press V or hold Alt and drag it.'
            : 'Object selected. Press V or hold Alt and drag it.'
          : 'No pixels selected.',
      );
    };
    const method = advancedValue('smartMethod');
    clearTimeout(smartTimeout);
    smartTimeout = setTimeout(
      () => {
        if (valid()) failed('Recognition timed out.');
      },
      method === 'ai' ? 180000 : 15000,
    );
    smartPending = true;
    setPropertyButton('smartCancel', { disabled: false });
    propertyPresentation.setSmartProgress('Identifying object…');
    say(method === 'ai' ? 'Identifying object with local AI…' : 'Finding object and nearby strokes…');
    const prompt = { id, key, w: pw, h: ph, x, y, method };
    if (smartSentKey === key) {
      smartWorker.postMessage(prompt);
    } else {
      const preview = makeCanvas();
      preview.width = pw;
      preview.height = ph;
      const pc = preview.getContext('2d', { willReadFrequently: true });
      pc.drawImage(activeLayer().canvas, 0, 0, pw, ph);
      const rgba = pc.getImageData(0, 0, pw, ph).data;
      smartWorker.postMessage({ ...prompt, rgba }, [rgba.buffer]);
      smartSentKey = key;
    }
  } catch (error) {
    failed(error.message || 'Could not start object recognition.');
  }
}
function extractSelection(cut) {
  if (!selected || !selectionBounds || !canEdit() || !layerRoom()) return null;
  const original = activeLayer();
  const refine = smartSelectionLayer === activeId;
  const solid = cut && advancedValue('liftFill');
  const extracted = refine
    ? extractSmartObject(original.canvas, mask, selectionBounds, makeCanvas)
    : extractManualObject(original.canvas, mask, selectionBounds, makeCanvas, cut);
  if (!extracted.count) return null;
  const { bounds, pixels, coverage, object, background } = extracted;
  const { x, y, w, h } = bounds;
  const before = cut ? prepareEdit() : documentState();
  const origin = original.objectSourceKey || makeProjectId();
  const item = {
    ...newLayer(original.name + ' selection'),
    opacity: original.opacity,
    blend: original.blend,
    objectLayer: true,
    objectOrigin: origin,
  };
  item.canvas.getContext('2d').putImageData(new ImageData(object, w, h), x, y);
  if (cut) {
    if (solid) {
      fillSelectionPixels(pixels.data, coverage.data, advancedValue('liftColor'));
    } else pixels.data.set(background);
    ctx.putImageData(pixels, x, y);
    replaceActive({ text: null, objectSourceKey: origin });
  } else replaceActive({ objectSourceKey: origin });
  layers = insertLayer(layers, activeId, item);
  activeId = item.id;
  bindActive();
  source = null;
  sampling = false;
  return { before, item, bounds };
}
function liftSelection(cut) {
  if (gesture || loadingProject) return;
  let extracted;
  try {
    extracted = extractSelection(cut);
  } catch (error) {
    say('Could not extract object: ' + error.message);
    return;
  }
  if (!extracted) {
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
  const canvas = makeCanvas();
  canvas.width = image.width;
  canvas.height = image.height;
  const c = canvas.getContext('2d');
  c.translate(metadata.x, metadata.y);
  if (metadata.matrix) c.transform(...metadata.matrix, 0, 0);
  else c.scale(metadata.sx, metadata.sy);
  c.font = textFont(metadata);
  c.fillStyle = metadata.color;
  c.textBaseline = 'top';
  metadata.value.split('\n').forEach((line, i) => c.fillText(line, 0, i * metadata.size * 1.2));
  textBounds.remember(canvas, metadata);
  return canvas;
}
async function editText(create) {
  if (gesture || loadingProject || (!create && (!canEdit() || !activeLayer().text))) return;
  if (create && !layerRoom()) return;
  const previous = create
    ? {
        value: '',
        font: 'sans-serif',
        size: 48,
        color: toolValue('color'),
        x: image.width / 4,
        y: image.height / 4,
        sx: 1,
        sy: 1,
      }
    : activeLayer().text;
  const generation = documentRevisions.generation;
  const targetId = activeId;
  const fields = await requestEditorForm(document, textForm(previous));
  if (!fields || gesture || loadingProject || generation !== documentRevisions.generation || activeId !== targetId)
    return;
  if (create ? !layerRoom() : !canEdit() || activeLayer().text !== previous) return;
  const { value, font } = fields;
  if (!value.trim()) return;
  const metadata = { ...previous, value, font: font.trim() || 'sans-serif', size: Number(fields.size) };
  if (!validText(metadata)) {
    say('Invalid text or font size.');
    return;
  }
  changeLayers(() => {
    const canvas = textCanvas(metadata);
    if (create) {
      const item = { ...newLayer(value.trim().slice(0, 40)), canvas, text: metadata };
      layers = insertLayer(layers, activeId, item);
      activeId = item.id;
    } else replaceActive({ canvas, text: metadata });
  });
  choose('transform');
  say('Editable text layer. Use Edit text layer to change the wording or font.');
}
function smartMoveSource() {
  if (selected && smartSelectionLayer === activeId) return activeId;
  if (smartPickedLayer === activeId || altReturnTool === 'smart' || lastNonMoveTool === 'smart') {
    return sourceForObject(layers, activeLayer())?.id ?? null;
  }
  return null;
}
function startTransform(e, p, target = e.target) {
  const explicitCorner = target.closest('[data-transform-corner]')?.dataset.transformCorner;
  const rotate = Boolean(target.closest('[data-transform-rotate]'));
  if (smartPending) {
    say('Wait for object recognition to finish, then drag.');
    return;
  }
  const pendingSelection = Boolean(selected && selectionBounds && canEdit());
  if (pendingSelection && explicitCorner === undefined && !rotate) {
    const { x, y, w, h } = selectionBounds;
    if (p.x < x || p.x >= x + w || p.y < y || p.y >= y + h) {
      say('Drag inside the selected object or deselect it first.');
      return;
    }
  }
  if (explicitCorner === undefined && !rotate && !pendingSelection) {
    const hit = pickMoveLayer(layers, activeId, transformBounds, p.x, p.y, advancedValue('moveAutoSelect'));
    if (!hit) {
      say('Click a visible layer to select it.');
      return;
    }
    selectLayer(hit.id);
  }
  if (!canEdit()) {
    say('Layer selected. Unlock it to transform.');
    return;
  }
  const b = pendingSelection ? selectionBounds : transformBounds || layerBounds.get(activeLayer().canvas);
  if (!b) return;
  e.preventDefault();
  gesture = {
    kind: 'transform',
    pointerId: e.pointerId,
    pendingSelection,
    returnSourceId: smartMoveSource(),
    layerId: activeId,
    start: p,
    original: b,
    bounds: b,
    handle: explicitCorner === undefined ? -1 : Number(explicitCorner),
    rotate,
    angle: 0,
    changed: false,
    sourceCanvas: activeLayer().canvas,
  };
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
  g.snapGuides = null;
  if (!advancedValue('snapEnabled') || bypass) {
    g.previousSnap = {};
    return next;
  }
  g.snapTargets ??= getSnapTargets();
  const result = snapBounds(next, g.snapTargets, zoom, g.handle, g.previousSnap);
  const b = result.bounds;
  const outside =
    g.handle < 0
      ? b.x + b.w < 1 || b.y + b.h < 1 || b.x > image.width - 1 || b.y > image.height - 1
      : b.x < 0 || b.y < 0 || b.x + b.w > image.width || b.y + b.h > image.height;
  if (outside) {
    g.previousSnap = {};
    return next;
  }
  g.previousSnap = g.snapGuides = result.guides;
  return b;
}
function moveTransform(g, p, preserve, bypass) {
  if (g.layerId !== activeId || g.blocked) return;
  const dx = p.x - g.start.x;
  const dy = p.y - g.start.y;
  if (!g.documentBefore && !g.keyboard && Math.hypot(dx, dy) * zoom < 2) return;
  const next = transformGeometry(g, p, preserve, image.width, image.height, (bounds) =>
    applyTransformSnap(g, bounds, preserve || bypass || g.keyboard),
  );
  alignment.guides(advancedValue('guidesEnabled') ? g.snapGuides : null, zoom);
  if (!g.documentBefore && !next.changed) return;
  if (g.matrix?.every((value, i) => value === next.matrix[i])) return;
  if (!g.documentBefore) {
    if (g.pendingSelection) {
      let extracted;
      try {
        extracted = extractSelection(true);
      } catch (error) {
        g.blocked = true;
        say('Could not repair the selected object: ' + error.message);
        return;
      }
      if (!extracted) {
        g.blocked = true;
        say('Could not separate the selected object.');
        return;
      }
      g.documentBefore = extracted.before;
      g.layerId = activeId;
      g.sourceCanvas = extracted.item.canvas;
      g.sourceBounds = extracted.bounds;
      prepareEdit();
    } else g.documentBefore = prepareEdit();
  }
  const { matrix, bounds, angle, changed } = next;
  g.rasterSource ??= rasterTransforms.get(g.sourceCanvas, g.sourceBounds || g.original);
  const prior = g.rasterSource.matrix;
  const translated = prior[0] === 1 && prior[1] === 0 && prior[2] === 0 && prior[3] === 1;
  const footprint = {
    ...g.rasterSource.bounds,
    x: g.rasterSource.bounds.x + prior[4],
    y: g.rasterSource.bounds.y + prior[5],
  };
  const region = translated ? translationRegion(footprint, g.matrix, matrix, image.width, image.height) : null;
  g.matrix = matrix;
  g.angle = angle;
  g.changed = changed;
  const originalText = g.documentBefore.layers.find((l) => l.id === activeId)?.text;
  if (originalText) {
    const text = transformText(originalText, ...matrix);
    replaceActive({ canvas: textCanvas(text), text });
  } else {
    drawRasterTransform(ctx, g.rasterSource.canvas, composeAffine(matrix, prior), region, g.rasterSource.bounds);
    rasterTransforms.remember(activeLayer().canvas, g.rasterSource, matrix);
  }
  g.bounds = bounds;
  renderDocument(originalText ? null : region);
  // Move has no raster selection overlay; only the DOM frame changes.
  refreshTransformFrame();
}
function moveKeyboard(e) {
  if (tool !== 'transform' || e.target !== stage || gesture || touches.size || space || smartPending) return false;
  const key = e.key;
  const arrow = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key);
  const rotate = key === '[' || key === ']';
  if (!arrow && !rotate) return false;
  e.preventDefault();
  if (!canEdit() || loadingProject) return true;
  const b = selectionBounds || transformBounds || layerBounds.get(activeLayer().canvas);
  if (!b) return true;
  const { start, end, handle, rotate: rotating } = keyboardTransform(b, key, e.shiftKey, e.ctrlKey || e.metaKey);
  const g = {
    kind: 'transform',
    keyboard: true,
    pendingSelection: Boolean(selected && selectionBounds),
    returnSourceId: smartMoveSource(),
    layerId: activeId,
    original: b,
    bounds: b,
    start,
    handle,
    rotate: rotating,
    sourceCanvas: activeLayer().canvas,
  };
  runKeyboardTransform(g, end);
  return true;
}
function runKeyboardTransform(g, end) {
  gesture = g;
  let cancelled = false;
  try {
    moveTransform(g, end, false, true);
  } catch (error) {
    cancelled = true;
    say('Could not transform layer: ' + error.message);
  } finally {
    gesture = null;
    finishTransform(g, cancelled);
    syncTemporaryTool();
  }
}
function centerMoveLayer() {
  if (tool !== 'transform' || gesture || loadingProject || selected || !canEdit()) return;
  const b = layerBounds.get(activeLayer().canvas);
  if (!b) return;
  const start = { x: b.x, y: b.y };
  runKeyboardTransform(
    {
      kind: 'transform',
      keyboard: true,
      layerId: activeId,
      original: b,
      bounds: b,
      start,
      handle: -1,
      rotate: false,
      sourceCanvas: activeLayer().canvas,
    },
    { x: (image.width - b.w) / 2, y: (image.height - b.h) / 2 },
  );
  stage.focus({ preventScroll: true });
}
function finishTransform(g, cancel) {
  if (g.documentBefore) {
    if (cancel || !g.changed) restore(g.documentBefore);
    else {
      clearMask();
      if (g.returnSourceId !== null && g.returnSourceId !== undefined) {
        selectLayer(g.returnSourceId);
        if (altReturnTool === null) choose('smart');
      }
      remember(g.documentBefore);
      renderLayers();
      say(
        g.returnSourceId != null
          ? 'Object moved. Click another object to select it.'
          : 'Layer transformed. Undo restores the previous position.',
      );
    }
  }
  if (g.documentBefore) transformBounds = selectionBounds || layerBounds.get(activeLayer().canvas);
  renderOverlay();
  resizeViewport();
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
  const x = Math.floor(p.x);
  const y = Math.floor(p.y);
  const w = image.width;
  const h = image.height;
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  if (tool === 'eyedropper') {
    const color = sampledColor(displayCtx.getImageData(x, y, 1, 1).data);
    if (color) {
      toolSettingsPort.apply('color', color);
      say('Sampled color ' + color + '.');
    } else say('Transparent pixel. Choose a visible color.');
    return;
  }
  if (!canEdit()) {
    say('Select a visible, unlocked layer to edit.');
    return;
  }
  const patch = fillPatch(
    capture().data,
    w,
    h,
    x,
    y,
    value('tolerance'),
    toolSettingsPort.getValue('contiguous'),
    toolValue('color'),
    selected ? selectionBounds : null,
    selected && selectionBounds
      ? mc.getImageData(selectionBounds.x, selectionBounds.y, selectionBounds.w, selectionBounds.h).data
      : null,
  );
  if (!patch) return;
  const opacity = value('opacity') / 100;
  if (!opacity) return;
  const { bounds, pixels } = patch;
  const original = activeLayer();
  const before = prepareEdit();
  replaceActive({ text: null });
  clearLayer();
  lc.putImageData(new ImageData(pixels, bounds.w, bounds.h), bounds.x, bounds.y);
  composite(original.canvas, false, opacity, bounds);
  clearLayer();
  const previous = original.canvas.getContext('2d').getImageData(bounds.x, bounds.y, bounds.w, bounds.h).data;
  const current = ctx.getImageData(bounds.x, bounds.y, bounds.w, bounds.h).data;
  if (current.every((byte, index) => byte === previous[index])) {
    replaceActive(original);
    renderDocument(bounds);
    say('Fill did not change any pixels.');
    return;
  }
  remember(before);
  renderLayers();
  say('Area filled.');
  publishRasterCommit(
    'fill',
    before.layers.find((item) => item.id === activeId),
    activeLayer(),
    bounds,
  );
}
function start(e) {
  if (gesture || loadingProject || (e.button !== 0 && e.button !== 1)) return;
  settleOpacity();
  flushView();
  trackClonePointer(e);
  stage.focus({ preventScroll: true });
  const raw = point(e);
  if (tool === 'hand' || space || e.button === 1 || !stage.contains(e.target)) {
    e.preventDefault();
    viewportMotion.begin();
    gesture = { kind: 'pan', x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    refreshCloneIndicators();
    viewport.setPointerCapture(e.pointerId);
    return;
  }
  const hover = hoverPoint();
  const p = hover ?? raw;
  const target = hover
    ? (document.elementFromPoint(e.clientX + (p.x - raw.x) * zoom, e.clientY + (p.y - raw.y) * zoom) ?? stage)
    : e.target;
  if (hover && !stage.contains(target)) return;
  const handle = target.closest('[data-corner]');
  if (tool === 'inpaint') {
    if (!canEdit() || aiRequest) {
      say(aiRequest ? 'Cancel or finish generation before editing the mask.' : 'Select a visible, unlocked layer.');
      return;
    }
    const mode = advancedValue('inpaintMaskMode');
    const corner = handle?.dataset.corner;
    const b = selectionBounds;
    if (
      (corner || mode === 'move') &&
      (!b || (!corner && (p.x < b.x || p.x > b.x + b.w || p.y < b.y || p.y > b.y + b.h)))
    )
      return;
    gesture = beginMaskGesture(mask, layer, b, p, mode, corner, value('size'));
    gesture.pointerId = e.pointerId;
    stage.setPointerCapture(e.pointerId);
    if (gesture.kind === 'inpaintBrush') {
      selected = true;
      strokeMask(gesture, layer, p);
      paintGesture(gesture);
    }
    return;
  }
  if (handle && e.button === 0) {
    smartRequest++;
    if (smartPending) finishSmart('Recognition cancelled.');
    startResize(e, p, handle.dataset.corner);
    return;
  }
  if (tool === 'fill' || tool === 'eyedropper') {
    applyPointTool(p);
    return;
  }
  if (tool === 'text') {
    placeText(p);
    return;
  }
  if (tool === 'clone' && sampling) {
    source = p;
    sampling = false;
    updateGuide();
    say('Clone source set. Drag to copy from the sampled area.');
    renderOverlay();
    return;
  }
  if (tool === 'transform') {
    startTransform(e, p, target);
    if (gesture && gesture.handle < 0 && hover) gesture.axis = hoverLock.axis;
    return;
  }
  if (tool === 'smart') {
    smartSelect(p, maskMode(e));
    return;
  }
  if (tool === 'wand') {
    wand(p, maskMode(e));
    return;
  }
  if (tool === 'clone' && !source) {
    say('Press Set source and click the image first.');
    return;
  }
  if (!selections.has(tool) && !canEdit()) {
    say('Select a visible, unlocked layer to edit.');
    return;
  }
  const g = {
    kind: tool,
    pressure: strokePressure(tool, e),
    axis: hover ? hoverLock.axis : null,
    start: p,
    last: p,
    points: [p],
    mode: maskMode(e),
    width: tool === 'pencil' ? Math.min(3, value('size')) : value('size'),
    color: toolValue('color'),
    opacity: value('opacity') / 100,
    feather: value(tool === 'brush' ? 'brushFeather' : 'feather') / 100,
    filled: toolSettingsPort.getValue('filled'),
    pointerId: e.pointerId,
  };
  gesture = g;
  stage.setPointerCapture(e.pointerId);
  if (selections.has(tool)) {
    refreshSelectionHandles();
    return;
  }
  g.documentBefore = prepareEdit();
  replaceActive({ text: null });
  g.before = g.documentBefore.layers.find((item) => item.id === activeId).canvas;
  clearLayer();
  if (tool === 'clone') {
    sc.clearRect(0, 0, snapshot.width, snapshot.height);
    sc.drawImage(activeLayer().canvas, 0, 0);
    g.offset = { x: source.x - p.x, y: source.y - p.y };
    refreshCloneIndicators();
    cloneDab(p, g);
  } else if (!shapes.has(tool)) freehandStroke(p, p, g);
  g.commitRegion = strokeRegion(p, p, g.width, image.width, image.height);
  composite(g.before, tool === 'eraser', g.opacity, g.commitRegion);
}
const directionalPoint = (g, p, held, origin) => projectDirection(g, p, held, origin, snapDirection);
function initializeDragModifiers(e) {
  initializeGestureModifiers(gesture, e, point, refreshCloneIndicators);
}
function move(e, deferPreview = false) {
  const g = gesture;
  if (!g) return;
  if (g.pointerId !== e.pointerId) return;
  const previousEvent = g.lastEvent;
  const pressure = strokePressure(g.kind, e, g.pressure);
  g.lastEvent = { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId };
  const wasConstrained = g.constrained;
  g.constrained = e.shiftKey;
  if (g.kind === 'pan') {
    const raw = { x: e.clientX, y: e.clientY };
    if (wasConstrained && !e.shiftKey && previousEvent) {
      g.x = previousEvent.clientX;
      g.y = previousEvent.clientY;
    }
    const p = directionalPoint(g, raw, e.shiftKey, g.last);
    viewportMotion.drag(p.x - g.x, p.y - g.y);
    g.x = p.x;
    g.y = p.y;
    g.last = p;
    return;
  }
  let p = offsetPoint(point(e), g.pointerOffset);
  if (g.kind === 'inpaintBrush') {
    strokeMask(g, layer, directionalPoint(g, p, e.shiftKey, g.last));
    if (!deferPreview) paintGesture(g);
    return;
  }
  if (g.kind === 'inpaintMaskTransform') {
    previewMaskTransform(g, mask, p, resizeGeometry, e);
    renderOverlay();
    return;
  }
  if (g.kind === 'transform') {
    if (g.handle < 0 && !g.rotate) p = directionalPoint(g, p, e.shiftKey, g.start);
    moveTransform(g, p, e.shiftKey, e.altKey);
    if (g.handle >= 0 && e.shiftKey) {
      const b = g.original;
      const next = g.bounds;
      p = {
        x: g.start.x + next.x - b.x + (g.handle % 2 ? next.w - b.w : 0),
        y: g.start.y + next.y - b.y + (g.handle >= 2 ? next.h - b.h : 0),
      };
    }
    g.last = p;
    refreshCloneIndicators();
    return;
  }
  if (g.kind === 'resize') {
    previewResize(g, p, e);
    if (e.shiftKey) {
      const b = g.bounds;
      const next = g.target;
      p = {
        x: g.start.x + next.x - b.x + (g.corner.endsWith('e') ? next.w - b.w : 0),
        y: g.start.y + next.y - b.y + (g.corner.startsWith('s') ? next.h - b.h : 0),
      };
    }
    g.last = p;
    refreshCloneIndicators();
    return;
  }
  const box = ['rect', 'ellipse', 'rectSelect', 'ellipseSelect'].includes(g.kind);
  if (box || shapes.has(g.kind)) {
    if (!box) p = directionalPoint(g, p, e.shiftKey, g.start);
    const geometry = dragGeometry(g.start, p, box && e.shiftKey, e.ctrlKey || e.metaKey, box);
    g.from = geometry.from;
    p = geometry.to;
  } else {
    if (previousEvent?.clientX === e.clientX && previousEvent.clientY === e.clientY && pressure === (g.pressure ?? 1)) {
      if (!deferPreview) refreshCloneIndicators();
      return;
    }
    p = directionalPoint(g, p, e.shiftKey, g.last);
  }
  if (selections.has(g.kind)) {
    if (g.kind === 'lasso') g.points.push(p);
  } else if (shapes.has(g.kind)) {
    clearLayer();
    shape(lc, g.kind, g.from ?? g.start, p, g, layer.width, layer.height, shapePoints);
  } else {
    const region = strokeRegion(g.last, p, g.width, image.width, image.height);
    g.dirtyRegion = unionRegion(g.dirtyRegion, region);
    g.commitRegion = unionRegion(g.commitRegion, region);
    if (g.kind === 'clone') cloneLine(g.last, p, g);
    else freehandStroke(g.last, p, g, pressure);
  }
  g.last = p;
  if (!deferPreview) paintGesture(g);
}
function paintGesture(g) {
  if (g.kind === 'inpaintBrush') {
    previewMaskStroke(g, mask, layer);
    renderOverlay();
    return;
  }
  if (selections.has(g.kind)) {
    renderOverlay();
    oc.save();
    oc.strokeStyle = '#fff';
    oc.lineWidth = 2 / zoom;
    selectionPath(oc, g.kind, g.from ?? g.start, g.last, g.points);
    oc.stroke();
    oc.strokeStyle = '#111';
    oc.lineWidth = 1 / zoom;
    oc.setLineDash([5 / zoom, 4 / zoom]);
    oc.stroke();
    oc.restore();
  } else if (shapes.has(g.kind)) composite(g.before, g.kind === 'eraser', g.opacity);
  else if (g.dirtyRegion) {
    composite(g.before, g.kind === 'eraser', g.opacity, g.dirtyRegion);
    g.dirtyRegion = null;
  }
  refreshCloneIndicators();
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
  const samples = freehand ? e.getCoalescedEvents?.() : null;
  const events = samples?.length
    ? [
        ...samples.map((sample) => ({
          clientX: sample.clientX,
          clientY: sample.clientY,
          pointerId: e.pointerId,
          pointerType: e.pointerType,
          pressure: sample.pressure,
          type: 'pointermove',
          shiftKey: e.shiftKey,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
        })),
        e,
      ]
    : [e];
  gestureQueue.enqueue(events, freehand);
}
function finish(e, cancel = false) {
  finishGesture(e, cancel);
  syncTemporaryTool();
}
function finishGesture(e, cancel = false) {
  const g = gesture;
  if (!g || g.pointerId !== e.pointerId) return;
  if (cancel) gestureQueue.discard();
  else {
    gestureQueue.flush();
    move(e);
  }
  gesture = null;
  alignment.guides(null, zoom);
  if (g.kind === 'inpaintBrush' || g.kind === 'inpaintMaskTransform') {
    if (cancel) restoreMask(g, mask);
    clearLayer();
    selected = true;
    updateSelectionBounds();
    renderOverlay();
    refreshCloneIndicators();
    resizeViewport();
    if (!cancel && selected) openAi(true);
    return;
  }
  if (cancel || e.pointerType === 'touch') {
    clonePointer = null;
    hoverLock.axis = null;
  } else if (g.kind !== 'pan') {
    clonePointer = { clientX: e.clientX, clientY: e.clientY };
    hoverLock.axis = e.shiftKey ? (g.axis ?? null) : null;
  }
  if (g.kind === 'pan') {
    hoverLock.axis = null;
    if (cancel) clonePointer = null;
    else if (e.pointerType !== 'touch') clonePointer = { clientX: e.clientX, clientY: e.clientY };
    flushView();
    resizeViewport();
    if (cancel) viewportMotion.stop();
    else viewportMotion.release();
    return;
  }
  refreshCloneIndicators();
  if (g.kind === 'resize') {
    const changed =
      g.target.x !== g.bounds.x || g.target.y !== g.bounds.y || g.target.w !== g.bounds.w || g.target.h !== g.bounds.h;
    if (cancel || !changed) {
      restore(g.documentBefore);
      mc.clearRect(0, 0, mask.width, mask.height);
      mc.drawImage(g.stencil, g.bounds.x, g.bounds.y);
    } else {
      resizeHistory.add(g.documentBefore);
      remember(g.documentBefore);
      renderLayers();
    }
    updateSelectionBounds();
    renderDocument();
    renderOverlay();
    resizeViewport();
    return;
  }
  if (g.kind === 'transform') {
    finishTransform(g, cancel);
    return;
  }
  if (selections.has(g.kind)) {
    if (!cancel)
      applySelection(
        (c) => {
          selectionPath(c, g.kind, g.from ?? g.start, g.last, g.points);
          c.fillStyle = '#fff';
          c.fill();
        },
        g.mode,
        selectionFeatherRadius(),
      );
    else renderOverlay();
  } else if (cancel) {
    restore(g.documentBefore);
  } else {
    remember(g.documentBefore);
    renderLayers();
    const region = shapes.has(g.kind)
      ? strokeRegion(
          g.from ?? g.start,
          g.last,
          g.kind === 'arrow' ? Math.max(20, g.width * 8) : g.width,
          image.width,
          image.height,
        )
      : g.commitRegion;
    publishRasterCommit(
      g.kind,
      g.documentBefore.layers.find((item) => item.id === activeId),
      activeLayer(),
      region,
    );
  }
  clearLayer();
  renderOverlay();
  resizeViewport();
}
function shouldDeferTouch(e) {
  return (
    stage.contains(e.target) &&
    !e.target.closest('[data-corner], [data-transform-corner], [data-transform-rotate]') &&
    !space &&
    (['text', 'wand', 'smart', 'fill', 'eyedropper'].includes(tool) || (tool === 'clone' && sampling))
  );
}
function pinchMetrics() {
  const [a, b] = [...touches.values()];
  return measurePinch(a, b);
}
viewport.addEventListener('pointerdown', (e) => {
  if (loadingProject || (e.pointerType !== 'touch' && touches.size)) return;
  if (e.pointerType === 'touch') {
    if (gesture && !touches.has(gesture.pointerId)) return;
    touches.set(e.pointerId, localPoint(e));
    if (touches.size >= 2 || touchNavigation) {
      e.preventDefault();
      pendingTouch = null;
      if (gesture) finish({ pointerId: gesture.pointerId }, true);
      touchNavigation = true;
      clonePointer = null;
      if (touches.size === 2) pinch = pinchMetrics();
      viewport.setPointerCapture(e.pointerId);
      refreshCloneIndicators();
      refreshSelectionHandles();
      refreshTransformFrame();
      return;
    }
    // Click-only tools must not sample or select before a possible pinch.
    if (shouldDeferTouch(e)) {
      pendingTouch = e;
      viewport.setPointerCapture(e.pointerId);
      return;
    }
  }
  start(e);
  initializeDragModifiers(e);
});
stage.addEventListener('pointerenter', trackClonePointer);
stage.addEventListener('focus', refreshSmartCursor);
stage.addEventListener('blur', refreshSmartCursor);
viewport.addEventListener('pointermove', (e) => {
  if (touches.has(e.pointerId)) {
    const previous = touches.get(e.pointerId);
    const current = localPoint(e);
    touches.set(e.pointerId, current);
    if (pendingTouch?.pointerId === e.pointerId) {
      const origin = localPoint(pendingTouch);
      if (Math.hypot(current.x - origin.x, current.y - origin.y) > 8) {
        pendingTouch = null;
        touchNavigation = true;
        clonePointer = null;
        viewportMotion.begin();
        panTo(viewX + current.x - origin.x, viewY + current.y - origin.y);
        refreshCloneIndicators();
      }
      return;
    }
    if (touchNavigation) {
      if (touches.size >= 2 && pinch) {
        const next = pinchMetrics();
        setZoom(zoom * (next.distance / pinch.distance), pinch.center, next.center);
        pinch = next;
      } else if (touches.size === 1) {
        viewportMotion.drag(current.x - previous.x, current.y - previous.y);
      }
      return;
    }
  } else if (touches.size || (e.pointerType === 'touch' && !gesture)) return;
  if (gesture && gesture.pointerId !== e.pointerId) return;
  if (gesture?.kind === 'pan') {
    syncModifiers(e);
    move(e);
    return;
  }
  trackClonePointer(e);
  queueGestureMove(e);
});
stage.addEventListener('pointerleave', () => {
  clonePointer = null;
  hoverLock.axis = null;
  if (!viewFrame) refreshCloneIndicators();
});
function cancelNavigation() {
  viewportMotion.stop();
  const captured = new Set(touches.keys());
  if (gesture) {
    captured.add(gesture.pointerId);
    finish({ pointerId: gesture.pointerId }, true);
  }
  touches.clear();
  for (const id of captured) {
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
  }
  pinch = null;
  pendingTouch = null;
  touchNavigation = false;
  clonePointer = null;
  hoverLock.axis = null;
  refreshCloneIndicators();
  refreshSelectionHandles();
  refreshTransformFrame();
  resizeViewport();
}
function endPointer(e, cancel = false) {
  if (touches.delete(e.pointerId)) {
    if (touchNavigation) {
      pinch = touches.size >= 2 ? pinchMetrics() : null;
      if (touches.size === 1) viewportMotion.begin();
      if (!touches.size) {
        touchNavigation = false;
        clonePointer = null;
        flushView();
        resizeViewport();
        if (cancel) viewportMotion.stop();
        else viewportMotion.release();
      }
      return;
    }
    if (pendingTouch?.pointerId === e.pointerId) {
      const down = pendingTouch;
      pendingTouch = null;
      if (!cancel) start(down);
      resizeViewport();
      return;
    }
  }
  finish(e, cancel);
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
  const before = prepareEdit();
  replaceActive({ text: null });
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.drawImage(mask, 0, 0);
  ctx.restore();
  remember(before);
  renderDocument();
  renderLayers();
}
function selectAll() {
  if (gesture || loadingProject) return;
  applySelection((c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, mask.width, mask.height);
  }, 'replace');
}
function invert() {
  if (gesture || loadingProject) return;
  smartSelectionLayer = null;
  smartPickedLayer = null;
  smartRequest++;
  if (smartPending) finishSmart('Recognition cancelled.');
  if (!selected) {
    selectAll();
    return;
  }
  mc.save();
  mc.globalCompositeOperation = 'xor';
  mc.fillStyle = '#fff';
  mc.fillRect(0, 0, mask.width, mask.height);
  mc.restore();
  updateSelectionBounds();
  renderOverlay();
}
function openFile(file, asLayer = false) {
  if (!file || !file.type.startsWith('image/')) return;
  if (gesture || loadingProject) return;
  const generation = documentRevisions.generation;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = async () => {
    try {
      const w = img.naturalWidth,
        h = img.naturalHeight;
      if (w * h > maxPixels || w > 8192 || h > 8192) {
        say('Image too large. Maximum 8 megapixels and 8192 px per side.');
        return;
      }
      if (gesture || loadingProject || generation !== documentRevisions.generation) return;
      if (asLayer) {
        const canvas = makeCanvas();
        canvas.width = image.width;
        canvas.height = image.height;
        const scale = Math.min(1, image.width / w, image.height / h);
        const x = (image.width - w * scale) / 2;
        const y = (image.height - h * scale) / 2;
        let original = null;
        if (scale < 1) {
          if (currentLayerPixels() + w * h + image.width * image.height > maxLayerPixels) {
            say('Not enough layer memory to preserve the original image.');
            return;
          }
          const sourceCanvas = makeCanvas();
          sourceCanvas.width = w;
          sourceCanvas.height = h;
          sourceCanvas.getContext('2d').drawImage(img, 0, 0);
          original = { canvas: sourceCanvas, bounds: pixelBounds(sourceCanvas), matrix: [scale, 0, 0, scale, x, y] };
          if (!original.bounds) original = null;
        }
        canvas.getContext('2d').drawImage(img, x, y, w * scale, h * scale);
        addLayer(canvas, file.name || 'Imported image', original);
        return;
      }
      if (!(await confirmDiscard('Replace the current image? Unsaved changes will be lost.'))) return;
      if (generation !== documentRevisions.generation || gesture || loadingProject) return;
      resetCanvas(w, h);
      ctx.drawImage(img, 0, 0);
      renderDocument();
      renderLayers(true);
      startRecent(file.name);
      void refreshRecoveryDrafts().catch(recoveryError);
      say('Image opened locally.');
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    say('Could not open that image.');
  };
  img.src = url;
}
async function newImage() {
  if (gesture || loadingProject) return;
  const generation = documentRevisions.generation;
  const fields = await requestEditorForm(document, canvasForm(maxPixels));
  if (!fields || generation !== documentRevisions.generation || gesture || loadingProject) return;
  const w = Number(fields.width),
    h = Number(fields.height);
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w * h > maxPixels || w > 8192 || h > 8192) {
    say('Enter a valid size, up to 8 megapixels.');
    return;
  }
  if (!(await confirmDiscard('Create a blank image? Unsaved changes will be lost.'))) return;
  if (generation !== documentRevisions.generation || gesture || loadingProject) return;
  resetCanvas(w, h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  renderDocument();
  renderLayers(true);
  startRecent('Untitled ' + w + ' × ' + h);
  void refreshRecoveryDrafts().catch(recoveryError);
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
function runLocalInpaint(crop, cropMask, signal, texture = false, blend = 'auto') {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Repair cancelled.'));
      return;
    }
    const w = crop.width,
      h = crop.height;
    const pixels = crop.getContext('2d').getImageData(0, 0, w, h).data;
    const coverage = cropMask.getContext('2d').getImageData(0, 0, w, h).data;
    let worker;
    const cleanup = () => {
      worker?.terminate();
      signal.removeEventListener('abort', cancel);
    };
    const cancel = () => {
      cleanup();
      reject(new Error('Repair cancelled.'));
    };
    try {
      worker = new Worker(new URL('./inpaint-worker.js', location.href), { type: 'module' });
      signal.addEventListener('abort', cancel, { once: true });
      worker.onmessage = ({ data }) => {
        cleanup();
        if (data.error) reject(new Error(data.error));
        else {
          try {
            crop.getContext('2d').putImageData(new ImageData(data.result, w, h), 0, 0);
            resolve(crop);
          } catch (error) {
            reject(error);
          }
        }
      };
      worker.onerror = worker.onmessageerror = () => {
        cleanup();
        reject(new Error('Local repair worker failed.'));
      };
      worker.postMessage({ w, h, pixels, coverage, texture, blend }, [pixels.buffer, coverage.buffer]);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
function openAi(floating = false) {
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
  const form = aiFormState.getSnapshot();
  if (aiRequest || gesture || form.generateDisabled) return;
  if (!selected || !selectionBounds) {
    aiStatus('Paint a mask first.');
    return;
  }
  const gemini = form.mode === 'gemini';
  const prompt = form.prompt.trim();
  if (gemini && (!prompt || !form.geminiAvailable || location.hostname !== '127.0.0.1')) return;
  const controller = new AbortController();
  aiRequest = controller;
  const blend = form.blend;
  aiFormState.update({ busy: true, status: 'Preparing selected region…' });
  try {
    settleOpacity();
    const beforeState = documentState(),
      before = capture(),
      w = before.width,
      h = before.height,
      selection = mc.getImageData(0, 0, w, h),
      bounds = aiSelectionBounds(selection.data, w, h);
    if (!bounds) throw new Error('The selection is empty.');
    const coverage =
      aiFloating && value('inpaintFeather') > 0
        ? featherMask(mask, value('inpaintFeather')).getContext('2d').getImageData(0, 0, w, h).data
        : selection.data;
    const texture = form.mode === 'texture';
    const pad = Math.max(32, Math.ceil(Math.max(bounds.width, bounds.height) * (texture ? 1.5 : 0.2)));
    const side = Math.max(bounds.width, bounds.height) + pad * 2;
    const x = gemini ? Math.floor(bounds.left + bounds.width / 2 - side / 2) : Math.max(0, bounds.left - pad);
    const y = gemini ? Math.floor(bounds.top + bounds.height / 2 - side / 2) : Math.max(0, bounds.top - pad);
    const cropWidth = gemini ? side : Math.min(w, bounds.left + bounds.width + pad) - x;
    const cropHeight = gemini ? side : Math.min(h, bounds.top + bounds.height + pad) - y;
    const scale = Math.min(1, 1024 / Math.max(cropWidth, cropHeight));
    const crop = makeCanvas(),
      cropMask = makeCanvas();
    crop.width = cropMask.width = Math.max(1, Math.round(cropWidth * scale));
    crop.height = cropMask.height = Math.max(1, Math.round(cropHeight * scale));
    const cropContext = crop.getContext('2d'),
      maskContext = cropMask.getContext('2d');
    const sx = crop.width / cropWidth,
      sy = crop.height / cropHeight;
    cropContext.drawImage(activeLayer().canvas, -x * sx, -y * sy, w * sx, h * sy);
    maskContext.drawImage(mask, -x * sx, -y * sy, w * sx, h * sy);
    let generated;
    if (gemini) {
      const seamMask = maskContext.getImageData(0, 0, crop.width, crop.height);
      const originalPixels = cropContext.getImageData(0, 0, crop.width, crop.height);
      cropContext.globalCompositeOperation = 'destination-over';
      cropContext.fillStyle = '#fff';
      cropContext.fillRect(0, 0, crop.width, crop.height);
      maskContext.globalCompositeOperation = 'source-in';
      maskContext.fillStyle = '#fff';
      maskContext.fillRect(0, 0, crop.width, crop.height);
      maskContext.globalCompositeOperation = 'destination-over';
      maskContext.fillStyle = '#000';
      maskContext.fillRect(0, 0, crop.width, crop.height);
      aiStatus('Generating with private Workbench Gemini…');
      const response = await fetch('/paint/ai/inpaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt,
          image: crop.toDataURL('image/jpeg', 0.92).split(',')[1],
          mask: cropMask.toDataURL('image/jpeg', 1).split(',')[1],
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'AI generation failed.');
      if (!result.image?.data || !/^image\/(png|jpeg|webp)$/.test(result.image.mimeType))
        throw new Error('The AI returned an invalid image.');
      generated = new Image();
      generated.src = 'data:' + result.image.mimeType + ';base64,' + result.image.data;
      await generated.decode();
      if (aiRequest !== controller || controller.signal.aborted) return;
      if (Math.abs(generated.naturalWidth / generated.naturalHeight - 1) > 0.02)
        throw new Error('Gemini returned an unexpected image aspect ratio. Generate again.');
      aiStatus('Matching the generated edges to the image…');
      const aligned = makeCanvas();
      aligned.width = crop.width;
      aligned.height = crop.height;
      const alignedContext = aligned.getContext('2d');
      alignedContext.drawImage(generated, 0, 0, aligned.width, aligned.height);
      const generatedPixels = alignedContext.getImageData(0, 0, aligned.width, aligned.height);
      const radius = seamRadius(Math.min(bounds.width * sx, bounds.height * sy), blend);
      const blended = matchInpaintSeam(
        crop.width,
        crop.height,
        originalPixels.data,
        generatedPixels.data,
        seamMask.data,
        radius,
        true,
      );
      alignedContext.putImageData(new ImageData(blended, aligned.width, aligned.height), 0, 0);
      generated = aligned;
    } else {
      aiStatus('Repairing locally — nothing is uploaded…');
      generated = await runLocalInpaint(crop, cropMask, controller.signal, texture, blend);
    }
    if (aiRequest !== controller || controller.signal.aborted) return;
    if (
      !canEdit() ||
      activeId !== beforeState.activeId ||
      layers.length !== beforeState.layers.length ||
      layers.some((item, i) => item !== beforeState.layers[i]) ||
      image.width !== w ||
      image.height !== h ||
      !samePixels(capture().data, before.data) ||
      !selected ||
      !samePixels(mc.getImageData(0, 0, w, h).data, selection.data)
    )
      throw new Error('The image or selection changed. Generate again.');
    const patch = makeCanvas();
    patch.width = bounds.width;
    patch.height = bounds.height;
    const patchContext = patch.getContext('2d');
    patchContext.drawImage(generated, x - bounds.left, y - bounds.top, cropWidth, cropHeight);
    const resultPixels = patchContext.getImageData(0, 0, patch.width, patch.height),
      original = ctx.getImageData(bounds.left, bounds.top, patch.width, patch.height);
    for (let row = 0; row < patch.height; row++)
      for (let col = 0; col < patch.width; col++) {
        const i = (row * patch.width + col) * 4,
          maskIndex = ((row + bounds.top) * w + col + bounds.left) * 4;
        blendMaskedPixel(original.data, i, resultPixels.data, i, coverage[maskIndex + 3] / 255);
      }
    prepareEdit();
    replaceActive({ text: null });
    ctx.putImageData(original, bounds.left, bounds.top);
    remember(beforeState);
    renderDocument();
    renderLayers();
    clearMask();
    aiDialog.close();
    say((gemini ? 'Gemini fill' : 'Local repair') + ' applied. Undo restores the original.');
  } catch (error) {
    if (aiRequest === controller && !controller.signal.aborted)
      aiStatus(error instanceof Error ? error.message : 'AI generation failed.');
  } finally {
    if (aiRequest === controller) {
      aiRequest = null;
      aiFormState.update({ busy: false });
    }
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
let seedStatusRevision = 0;
async function refreshSeedVR2() {
  if (location.hostname !== '127.0.0.1') return;
  const revision = ++seedStatusRevision;
  let available = false;
  let reason = 'Start ComfyUI with SeedVR2 installed, then reopen AI upscale.';
  try {
    const response = await fetch('/paint/seedvr2/status', { headers: modelHeaders, cache: 'no-store' });
    const status = response.ok ? await response.json() : {};
    available = status.available === true;
    if (typeof status.reason === 'string') reason = status.reason;
  } catch {
    available = false;
  }
  if (revision !== seedStatusRevision || !upscaleDialog.open) return;
  upscaleSettings.update({ seedVisible: true, seedAvailable: available, seedReason: available ? '' : reason });
  if (!available && upscaleSettings.getSnapshot().model === 'seedvr2' && !upscaleJob && !modelDownload) {
    upscaleSettings.update({ model: 'photo' });
    upscaleOptions();
  }
}
let modelDownload = null;
const modelView = createUpscaleModelView((state, previous) => {
  if (nativeUpscaleDialog && !upscaleDialog.isReactOwned()) renderNativeUpscaleModels($, state, modelAction, previous);
});
function modelAction(row) {
  if (modelDownload || upscaleJob) return;
  return row.downloaded ? removeCachedModel(row.id) : prepareModels([row.id]);
}
let modelRefreshRevision = 0;
function formatModelSize(bytes) {
  return (bytes / 1000000).toFixed(1) + ' MB';
}
async function refreshModelManager() {
  const revision = ++modelRefreshRevision;
  try {
    const disk = await detectModelStorage();
    localModelStorage = disk;
    const cache = await openModelCache();
    const persisted = await navigator.storage?.persisted?.().catch(() => false);
    const rows = [];
    let total = 0;
    for (const [id, model] of Object.entries(upscaleModels)) {
      const stored = await cache?.match(modelKey(model));
      const size = Number(disk?.sizes[id] || stored?.headers.get('content-length') || 0);
      total += size;
      rows.push({
        id,
        label: modelLabels[id] + ' · ' + (size ? formatModelSize(size) + ' saved' : model.size + ' not downloaded'),
        downloaded: Boolean(size),
      });
    }
    let runtimeSize = 0;
    let runtimeCount = 0;
    for (const file of runtimeFiles) {
      const stored = await cache?.match(location.origin + '/paint/runtime-cache/1.22.0/' + file);
      if (stored) {
        runtimeCount++;
        runtimeSize += Number(stored.headers.get('content-length') || 0);
      }
    }
    if (revision !== modelRefreshRevision) return;
    const info =
      (disk
        ? 'Shared disk: ' + disk.directory
        : persisted
          ? 'Persistent browser storage'
          : 'Browser storage (may be cleared by the browser)') +
      ' · models ' +
      formatModelSize(total) +
      ' · runtime ' +
      formatModelSize(runtimeSize) +
      (runtimeCount === runtimeFiles.length ? ' ready' : ' not fully downloaded');
    const busy = Boolean(modelDownload || upscaleJob);
    modelView.update({
      rows,
      info,
      busy,
      persistDisabled: Boolean(persisted || busy || !navigator.storage?.persist),
      runtimeDisabled: Boolean(busy || !runtimeCount),
    });
  } catch (error) {
    if (revision === modelRefreshRevision)
      modelView.update({ info: error.message || 'Could not inspect model storage.' });
  }
}
async function requestModelPersistence() {
  try {
    const saved = await navigator.storage?.persist?.();
    modelView.update({
      downloadStatus: saved
        ? 'Browser granted persistent storage.'
        : 'Browser did not grant persistence. Downloads still use the device cache.',
    });
  } catch {
    modelView.update({ downloadStatus: 'Persistent storage is unavailable in this browser.' });
  }
  await refreshModelManager();
}
async function prepareModels(ids) {
  if (modelDownload || upscaleJob) return;
  const controller = new AbortController();
  modelDownload = controller;
  modelView.update({ downloading: true, downloadProgress: null, busy: true });
  const report = (label, bytes, total) => {
    if (modelDownload === controller && !controller.signal.aborted)
      modelView.update(modelDownloadFeedback(label, bytes, total));
  };
  upscaleSettings.update({ busy: true });
  // Request durable browser storage directly from the user's download action.
  void navigator.storage?.persist?.().catch(() => false);
  try {
    await refreshModelManager();
    for (const id of ids) {
      modelView.update({ downloadStatus: 'Preparing ' + modelLabels[id] + '…', downloadProgress: null });
      await getModelBytes(id, upscaleModels[id], localModelStorage, controller.signal, (bytes, total) =>
        report(modelLabels[id], bytes, total),
      );
    }
    modelView.update({ downloadStatus: 'Preparing shared neural runtime…', downloadProgress: null });
    await getRuntimeFiles(controller.signal, (bytes, total) => report('Neural runtime', bytes, total));
    modelView.update({ downloadStatus: 'Selected models and runtime are saved on this device.' });
  } catch (error) {
    modelView.update({ downloadStatus: controller.signal.aborted ? 'Download cancelled.' : error.message });
  } finally {
    if (modelDownload === controller) modelDownload = null;
    modelView.update({ downloading: false, downloadProgress: null });
    upscaleOptions();
    await refreshModelManager();
  }
}
async function removeCachedModel(id) {
  if (modelDownload || upscaleJob) return;
  const controller = new AbortController();
  modelDownload = controller;
  upscaleSettings.update({ busy: true });
  try {
    await refreshModelManager();
    if (localModelStorage) {
      const response = await fetch('/paint/models/' + id, { method: 'DELETE', headers: modelHeaders });
      if (!response.ok) throw new Error('Could not delete the shared model.');
    }
    const cache = await openModelCache();
    await cache?.delete(modelKey(upscaleModels[id]));
    modelView.update({ downloadStatus: modelLabels[id] + ' removed from this device.' });
  } catch (error) {
    modelView.update({ downloadStatus: error.message });
  } finally {
    modelDownload = null;
    upscaleOptions();
    await refreshModelManager();
  }
}
let upscaleJob = null;
let upscaleBefore = null;
const upscaleResultView = createUpscaleResultView((state) => {
  if (nativeUpscaleDialog && !upscaleDialog.isReactOwned()) renderNativeUpscaleResult($, state);
});
function discardUpscaleResult() {
  upscaleBefore = null;
  upscaleResultView.clear();
}
function upscaleOptions() {
  if (upscaleJob || modelDownload) return;
  discardUpscaleResult();
  const settings = upscaleSettings.getSnapshot();
  if (settings.model === 'seedvr2') {
    const short = Number(settings.resolution);
    const max = Number(settings.maximum);
    const valid = Number.isInteger(short) && Number.isInteger(max) && short >= 16 && max >= short && max <= 4096;
    upscaleSettings.update({ valid, busy: false });
    upscaleFeedback.update({
      dimensions: valid
        ? 'Target short edge ' + short + ' px · long edge up to ' + max + ' px'
        : 'Choose valid edges from 16 to 4096 px.',
      status: 'Private SeedVR2 · installed ComfyUI models are reused.',
    });
    return;
  }
  upscaleFeedback.update({
    status: 'Models and runtime are downloaded once and saved on this device. Large images may take time.',
  });
  try {
    const plan = upscalePlan(image.width, image.height, Number(settings.factor));
    const model = upscaleModels[settings.model];
    upscaleFeedback.update({
      dimensions:
        image.width + ' × ' + image.height + ' → ' + plan.width + ' × ' + plan.height + ' px · model ' + model.size,
    });
    upscaleSettings.update({ valid: true, busy: false });
  } catch (error) {
    upscaleFeedback.update({ dimensions: error.message });
    upscaleSettings.update({ valid: false, busy: false });
  }
}
function stopUpscale() {
  const job = upscaleJob;
  if (!job) return;
  upscaleJob = null;
  job.controller?.abort();
  job.worker?.terminate();
  upscaleSettings.update({ busy: false, running: false });
  upscaleFeedback.update({ running: false, progress: null });
  void refreshModelManager();
}
function closeUpscale() {
  seedStatusRevision++;
  stopUpscale();
  modelDownload?.abort();
  discardUpscaleResult();
  upscaleDialog.close();
}
function openUpscale() {
  if (gesture || touches.size || loadingProject || exporter.isBusy() || aiDialog.open || upscaleDialog.open) return;
  settleOpacity();
  space = false;
  setAltHeld(false);
  upscaleOptions();
  upscaleDialog.showModal();
  void refreshModelManager();
  void refreshSeedVR2();
}
async function deleteUpscaleRuntime() {
  if (modelDownload || upscaleJob) return;
  modelDownload = new AbortController();
  upscaleSettings.update({ busy: true });
  try {
    await refreshModelManager();
    const cache = await openModelCache();
    for (const file of runtimeFiles) await cache?.delete(location.origin + '/paint/runtime-cache/1.22.0/' + file);
    modelView.update({ downloadStatus: 'Neural runtime removed. Models are retained.' });
  } catch (error) {
    modelView.update({ downloadStatus: error.message });
  } finally {
    modelDownload = null;
    upscaleOptions();
    await refreshModelManager();
  }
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
  const canvas = upscaleResultView.getSnapshot().result;
  if (!canvas) return;
  canvas.toBlob((blob) => {
    if (!blob) {
      upscaleFeedback.update({ status: 'Could not encode the PNG.' });
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'paint-upscaled-' + canvas.width + 'x' + canvas.height + '.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
function useUpscale() {
  const canvas = upscaleResultView.getSnapshot().result;
  if (!canvas || canvas.width * canvas.height > maxPixels) return;
  if (!confirm('Replace layers with the upscaled image? You can undo this action.')) return;
  const before = documentState();
  const item = newLayer('Upscaled image', canvas.width, canvas.height);
  item.canvas.getContext('2d').drawImage(canvas, 0, 0);
  restore({
    width: canvas.width,
    height: canvas.height,
    layers: [item],
    activeId: item.id,
    revision: Symbol(),
  });
  remember(before);
  closeUpscale();
  say('Opened upscaled image. Save or export to keep it.');
}
async function upscaleWithSeedVR2() {
  const settings = upscaleSettings.getSnapshot();
  if (!settings.seedAvailable || location.hostname !== '127.0.0.1') return;
  const controller = new AbortController();
  const job = { controller, worker: null, url: null };
  try {
    discardUpscaleResult();
    upscaleJob = job;
    upscaleSettings.update({ busy: true, running: true });
    upscaleFeedback.update({ running: true, progress: null });
    upscaleFeedback.update({ status: 'Sending image to your ComfyUI SeedVR2 workflow…' });
    const before = copyRasterSurface(makeCanvas, image, image.width, image.height);
    upscaleBefore = before.canvas;
    const context = before.context;
    const opaque = makeCanvas();
    opaque.width = image.width;
    opaque.height = image.height;
    const oc = opaque.getContext('2d');
    const inputPixels = context.getImageData(0, 0, opaque.width, opaque.height);
    const hasTransparency = !extendTransparentRgb(inputPixels.data, opaque.width, opaque.height);
    if (hasTransparency) {
      for (let i = 3; i < inputPixels.data.length; i += 4) inputPixels.data[i] = 255;
    }
    oc.putImageData(inputPixels, 0, 0);
    const png = await new Promise((resolve) => opaque.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('Could not prepare the SeedVR2 input.');
    if (upscaleJob !== job) return;
    const query = new URLSearchParams({
      resolution: settings.resolution,
      max: settings.maximum,
      half: settings.half ? '1' : '0',
    });
    upscaleFeedback.update({ status: 'SeedVR2 is processing in ComfyUI…' });
    const response = await fetch('/paint/seedvr2/upscale?' + query, {
      method: 'POST',
      headers: { ...modelHeaders, 'Content-Type': 'image/png' },
      body: png,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error((await response.json()).error || 'SeedVR2 failed.');
    const bitmap = await createImageBitmap(await response.blob());
    try {
      if (upscaleJob !== job) return;
      if (!bitmap.width || !bitmap.height || bitmap.width > 4096 || bitmap.height > 4096)
        throw new Error('SeedVR2 returned an image outside the supported dimensions.');
      const canvas = makeCanvas();
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const resultContext = canvas.getContext('2d');
      resultContext.drawImage(bitmap, 0, 0);
      if (hasTransparency) {
        resultContext.globalCompositeOperation = 'destination-in';
        resultContext.imageSmoothingQuality = 'high';
        resultContext.drawImage(upscaleBefore, 0, 0, canvas.width, canvas.height);
        resultContext.globalCompositeOperation = 'source-over';
      }
      stopUpscale();
      upscaleResultView.complete(canvas, upscaleBefore, maxPixels);
      upscaleBefore = null;
      upscaleFeedback.update({ status: 'SeedVR2 ready: ' + canvas.width + ' × ' + canvas.height + ' px.' });
    } finally {
      bitmap.close();
    }
  } catch (error) {
    if (upscaleJob !== job) return;
    stopUpscale();
    discardUpscaleResult();
    upscaleFeedback.update({ status: error.message });
  }
}
async function startUpscale() {
  const settings = upscaleSettings.getSnapshot();
  if (upscaleJob || modelDownload || settings.startDisabled) return;
  if (settings.model === 'seedvr2') {
    await upscaleWithSeedVR2();
    return;
  }
  const scale = Number(settings.factor);
  const id = settings.model;
  const model = upscaleModels[id];
  void navigator.storage?.persist?.().catch(() => false);
  const controller = new AbortController();
  const job = { controller, worker: null, url: null };
  let worker;
  try {
    upscalePlan(image.width, image.height, scale);
    discardUpscaleResult();
    upscaleJob = job;
    upscaleSettings.update({ busy: true, running: true });
    upscaleFeedback.update({ running: true, progress: null });
    upscaleFeedback.update({ status: 'Preparing saved model…' });
    await refreshModelManager();
    const report = (label) => (bytes, total) => {
      if (upscaleJob !== job) return;
      const feedback = modelDownloadFeedback(label, bytes, total);
      upscaleFeedback.update({ status: feedback.downloadStatus, progress: feedback.downloadProgress });
    };
    const bytes = await getModelBytes(id, model, localModelStorage, controller.signal, report(modelLabels[id]));
    if (upscaleJob !== job) return;
    const runtime = await getRuntimeFiles(controller.signal, report('Neural runtime'));
    if (upscaleJob !== job) return;
    const before = copyRasterSurface(makeCanvas, image, image.width, image.height, true);
    upscaleBefore = before.canvas;
    const context = before.context;
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    worker = new Worker(new URL('./upscale-worker.js', location.href), { type: 'module' });
    job.worker = worker;
    upscaleSettings.update({ busy: true, running: true });
    upscaleFeedback.update({ running: true, progress: null });
    upscaleFeedback.update({ status: 'Starting local neural upscaler…' });
    worker.onmessage = ({ data }) => {
      if (upscaleJob !== job) return;
      if (data.error) {
        stopUpscale();
        discardUpscaleResult();
        upscaleFeedback.update({ status: data.error });
      } else if (data.result) {
        try {
          const { width, height, pixels } = data.result;
          const canvas = makeCanvas();
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
          stopUpscale();
          upscaleResultView.complete(canvas, upscaleBefore, maxPixels);
          upscaleBefore = null;
          upscaleFeedback.update({
            status: 'Ready: ' + width + ' × ' + height + ' px. Original layers are unchanged.',
          });
        } catch (error) {
          stopUpscale();
          discardUpscaleResult();
          upscaleFeedback.update({ status: error.message });
        }
      } else {
        upscaleFeedback.update({ status: data.message, progress: data.value });
      }
    };
    worker.onerror = worker.onmessageerror = () => {
      if (upscaleJob !== job) return;
      stopUpscale();
      discardUpscaleResult();
      upscaleFeedback.update({ status: 'The neural runtime could not start. Try another browser or smaller image.' });
    };
    worker.postMessage({ model, bytes, runtime, pixels, w: image.width, h: image.height, scale }, [
      pixels.buffer,
      bytes,
      ...Object.values(runtime),
    ]);
  } catch (error) {
    if (upscaleJob !== job) return;
    if (worker && !job.worker) worker.terminate();
    stopUpscale();
    discardUpscaleResult();
    upscaleFeedback.update({ status: error.message });
  }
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
  else {
    smartWorker?.terminate();
    smartWorker = null;
    smartSentKey = null;
  }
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
document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase(),
    mod = e.ctrlKey || e.metaKey;
  if (
    (aiDialog.open && (!aiFloating || aiDialog.contains(e.target))) ||
    upscaleDialog.open ||
    recentPanel.isOpen() ||
    document.querySelector('[data-paint-modal]') ||
    e.isComposing ||
    e.defaultPrevented
  )
    return;
  if (key === 'alt' && !exporter.isOpen() && !e.target.closest('input,textarea,select,[contenteditable]')) {
    e.preventDefault();
    syncModifiers(e);
    return;
  }
  if (
    e.key === 'Shift' &&
    !gesture &&
    !exporter.isOpen() &&
    !e.target.closest('input,textarea,select,[contenteditable]')
  )
    syncModifiers(e);
  const editingText = Boolean(
    e.target.closest(
      'textarea,[contenteditable]:not([contenteditable="false"]),input:not([type]),input[type="text"],input[type="search"],input[type="email"],input[type="url"],input[type="tel"],input[type="password"],input[type="number"]',
    ),
  );
  const historyAction = historyShortcut(e, editingText);
  if (!exporter.isOpen() && historyAction) {
    e.preventDefault();
    if (historyAction === 'undo') undo();
    else redo();
    return;
  }
  if (e.target.closest('input,textarea,select,[contenteditable],summary')) return;
  if (mod && key === 's') {
    e.preventDefault();
    if (!exporter.isOpen()) download();
    return;
  }
  if (exporter.isOpen()) return;
  if (['Shift', 'Control', 'Meta'].includes(e.key)) gestureQueue.flush();
  syncModifiers(e);
  refreshDragModifiers(e);
  if (key === 'escape' && smartPending) {
    e.preventDefault();
    cancelSmart();
    return;
  }
  if (e.target.closest('input,textarea,select,[contenteditable],summary')) return;
  if (e.target.closest('button,a') && e.code === 'Space') return;
  if (smartKeyboard(e)) return;
  if (moveKeyboard(e)) return;
  if (mod) {
    if (['+', '=', '-', '0', '1'].includes(key)) {
      e.preventDefault();
      if (gesture || touches.size) return;
      if (key === '0') fit();
      else if (key === '1') actualSize();
      else setZoom(zoom * (key === '-' ? 0.8 : 1.25));
    } else if (key === 'a') {
      e.preventDefault();
      selectAll();
    } else if (key === 'd') {
      e.preventDefault();
      clearMask();
    }
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    space = true;
    refreshModifierHints();
    refreshCloneIndicators();
    return;
  }
  if (!gesture && !touches.size && (e.target === stage || space) && key.startsWith('arrow')) {
    e.preventDefault();
    const step = e.shiftKey ? 120 : 40;
    viewportMotion.scroll(
      key === 'arrowleft' ? step : key === 'arrowright' ? -step : 0,
      key === 'arrowup' ? step : key === 'arrowdown' ? -step : 0,
    );
    return;
  }
  if (key === 'escape') {
    const wasMoving = viewportMotion.stop();
    if (gesture || touches.size) {
      cancelNavigation();
      return;
    }
    if (wasMoving) return;
    if (tool === 'inpaint' && aiDialog.open && aiFloating) cancelAi();
    clearMask();
    sampling = false;
    updateGuide();
  } else if (key === 'delete' || key === 'backspace') {
    e.preventDefault();
    deleteSelection();
  } else {
    if (toolShortcuts[key] && !e.altKey && (e.target === stage || e.target.closest('.tools')))
      choose(toolShortcuts[key]);
  }
});
document.addEventListener('keyup', (e) => {
  if (['Shift', 'Control', 'Meta'].includes(e.key)) gestureQueue.flush();
  if (!e.target.closest('input,textarea,select,[contenteditable]') || gesture || altHeld || shiftHeld || commandHeld)
    syncModifiers(e);
  refreshDragModifiers(e);
  if (e.code === 'Space') {
    space = false;
    refreshModifierHints();
    refreshCloneIndicators();
  }
});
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
initRecovery();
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
