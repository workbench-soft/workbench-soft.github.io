import type { InpaintPorts } from './inpaint-types';
import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { aiStatus } from './inpaint-state.js';
import { settleOpacity } from './document-raster.js';
import { documentState } from './document-capture.js';
import { capture } from './project-open.js';
import { value } from './tool-settings.js';
import { activeLayer, canEdit } from './document-state.js';
import { featherMask } from '../engine/inpaint-mask.js';

export function createInpaintCapturePorts(): Pick<
  InpaintPorts,
  'busy' | 'hasSelection' | 'request' | 'status' | 'settle' | 'snapshot' | 'target'
> {
  let feather = 0;
  return {
    busy: () => Boolean(inpaint.aiRequest || input.gesture),
    hasSelection: () => Boolean(input.selected && input.selectionBounds),
    request: {
      current: () => inpaint.aiRequest,
      set: (controller) => {
        inpaint.aiRequest = controller;
      },
      busy: (busy) => inpaint.aiFormState.update({ busy }),
      error: aiStatus,
    },
    status: aiStatus,
    settle: settleOpacity,
    snapshot() {
      const state = documentState();
      const pixels = capture();
      const selection = surfaces.mc.getImageData(0, 0, pixels.width, pixels.height);
      let coverage = selection.data;
      feather = inpaint.aiFloating ? value('inpaintFeather') : 0;
      if (feather > 0) {
        const feathered = featherMask(surfaces.mask, feather).getContext('2d');
        if (!feathered) throw new Error('The selection canvas is unavailable.');
        coverage = feathered.getImageData(0, 0, pixels.width, pixels.height).data;
      }
      return { state, pixels, selection, coverage, source: activeLayer().canvas, mask: surfaces.mask };
    },
    target: () => ({
      editable: Boolean(
        !input.gesture &&
          !model.loadingProject &&
          !shared.sharedHold &&
          (!inpaint.aiFloating || value('inpaintFeather') === feather) &&
          (shared.sharedDocumentEdits.pending || canEdit()),
      ),
      revision: model.documentRevisions.revision,
      activeId: model.activeId,
      layers: model.layers,
      width: surfaces.image.width,
      height: surfaces.image.height,
      selected: input.selected,
      get pixels() {
        return capture().data;
      },
      get selection() {
        return surfaces.mc.getImageData(0, 0, surfaces.image.width, surfaces.image.height).data;
      },
    }),
  };
}
