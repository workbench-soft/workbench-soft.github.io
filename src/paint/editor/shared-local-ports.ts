import type { EditorSharedPorts } from './shared-types';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { documentState, refreshDirtyState } from './document-capture.js';
import { clearMask } from './selection-state.js';
import { resetCloneState, restore } from './document-restore.js';
import { choose } from './tool-palette.js';
import { recoveryStatus } from './project-save.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { scheduleView } from './viewport-render.js';
import { renderOverlay } from './selection-preview.js';

export function createSharedLocalPorts(): Pick<EditorSharedPorts, 'capture' | 'enter' | 'restore'> {
  return {
    capture: () => ({
      state: documentState(),
      tool: input.altReturnTool ?? input.tool,
      lastNonMoveTool: input.lastNonMoveTool,
      zoom: view.zoom,
      viewX: view.viewX,
      viewY: view.viewY,
      fitMode: view.fitMode,
      selected: input.selected,
      selectionBounds: input.selectionBounds,
      selection: input.selected ? surfaces.mc.getImageData(0, 0, surfaces.mask.width, surfaces.mask.height) : null,
      sources: input.sources,
      sampling: input.sampling,
      smartSelectionLayer: input.smartSelectionLayer,
      smartPickedLayer: input.smartPickedLayer,
    }),
    enter(state) {
      input.altHeld = false;
      input.altReturnTool = null;
      recovery.autosave.cancel();
      model.documentRevisions.reset();
      clearMask();
      resetCloneState();
      restore(state);
      choose(shared.sharedEditor.access('brush').allowed ? 'brush' : 'hand');
      recoveryStatus('Shared artwork is separate from local project recovery. Export a project copy to keep it.');
    },
    restore(local) {
      input.altHeld = false;
      input.altReturnTool = null;
      shared.sharedPresence?.clear();
      model.documentRevisions.reset();
      clearMask();
      restore(local.state);
      ({
        zoom: view.zoom,
        viewX: view.viewX,
        viewY: view.viewY,
        fitMode: view.fitMode,
        lastNonMoveTool: input.lastNonMoveTool,
        selected: input.selected,
        selectionBounds: input.selectionBounds,
        sources: input.sources,
        sampling: input.sampling,
        smartSelectionLayer: input.smartSelectionLayer,
        smartPickedLayer: input.smartPickedLayer,
      } = local);
      if (local.selection) surfaces.mc.putImageData(local.selection, 0, 0);
      choose(local.tool);
      input.sampling = local.sampling;
      input.lastNonMoveTool = local.lastNonMoveTool;
      refreshCloneIndicators();
      scheduleView();
      renderOverlay();
      refreshDirtyState();
      recoveryStatus('Local project restored with its edit history.');
      surfaces.stage.focus({ preventScroll: true });
    },
  };
}
