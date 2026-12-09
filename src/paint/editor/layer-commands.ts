import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { changeLayers } from './layer-actions.js';
import { layerRoom, renderDocument, replaceActive, settleOpacity } from './document-raster.js';
import { newLayer, refreshDirtyState } from './document-capture.js';
import { activeLayer } from './document-state.js';
import { say } from './tool-settings.js';
import { changeSharedLayer, sharedLayerAccess } from './shared-layer-actions.js';
import { refreshLayerControls } from './layer-presentation.js';
import { openFile } from './file-import.js';
import { openProject } from './project-open.js';
import { $, context2D } from './dom.js';
import { insertLayer } from '../engine/layer-stack.js';
import { createLayerStructureCommands } from './layer-structure-commands.js';
import { layerBlends, bindNativeLayerControls } from '../../../public/paint/modules/layer-commands.js';
import { blendModes } from '../collaboration/layer-metadata';
import { retainedPngs } from '../../../public/paint/modules/project-retained-png.js';

type RetainedSource = NonNullable<ReturnType<typeof surfaces.rasterTransforms.record>>;

export function addLayer(canvas?: CanvasImageSource, name?: string, original: RetainedSource | null = null) {
  changeLayers(() => {
    if (!layerRoom()) return false;
    const item = newLayer(name || model.layerFactory.nextName);
    if (canvas) {
      context2D(item.canvas).drawImage(canvas, 0, 0);
      const retained = retainedPngs.get(canvas);
      if (retained) retainedPngs.set(item.canvas, retained);
    }
    if (original) surfaces.rasterTransforms.restore(item.canvas, original);
    model.layers = insertLayer(model.layers, model.activeId, item);
    model.activeId = item.id;
  }, 'add');
}

export function setLayerBlend(value: string) {
  const blend = blendModes.find((mode) => mode === value);
  if (!blend || !recovery.blendModes.has(blend)) return;
  if (changeSharedLayer((commands) => commands.update(activeLayer().layerKey, { blend }))) return;
  changeLayers(() => replaceActive({ blend }));
}

export function setLayerOpacity(percent: number) {
  if (input.gesture || model.loadingProject || shared.sharedHold || !Number.isFinite(percent)) return;
  const access = sharedLayerAccess(true);
  if (!access.allowed) return say(access.reason);
  model.opacityTransaction.begin();
  replaceActive({ opacity: Math.max(0, Math.min(100, percent)) / 100 });
  refreshLayerControls();
  renderDocument();
  refreshDirtyState();
}

export function initializeLayerCommands() {
  ui.layerControlCommands = createLayerStructureCommands();
  ui.layerControls = {
    actions: ui.layerControlCommands,
    setBlend: setLayerBlend,
    setOpacity: setLayerOpacity,
    commitOpacity: settleOpacity,
    openLayerFile: (file) => openFile(file, true),
    openProjectFile: (file) => openProject(file),
    blends: layerBlends,
  };
  ui.releaseNativeLayerControls = bindNativeLayerControls($, ui.layerControls);
}
