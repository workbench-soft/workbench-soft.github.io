import type { InpaintPorts } from './inpaint-types';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { makeCanvas } from './surfaces.js';
import { runLocalInpaint } from './inpaint-state.js';
import { prepareEdit, renderDocument, replaceActive } from './document-raster.js';
import { activeLayer } from './document-state.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import { seamRadius, matchInpaintSeam } from '../../../public/paint/modules/inpaint-seam.js';
import { clearEditableText } from '../engine/text-lifecycle.js';
import { sharedMaskedResult } from '../engine/shared-masked-result.js';

export function createInpaintTargetPorts(): Pick<InpaintPorts, 'context' | 'generation' | 'commit'> {
  return {
    context: () => model.ctx,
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
      clearEditableText(activeLayer(), replaceActive);
      model.ctx.putImageData(pixels, bounds.left, bounds.top);
      const original = state.layers.find((item) => item.id === model.activeId);
      if (shared.sharedEditor?.active && !original) throw new Error('The original layer is unavailable.');
      const edit =
        shared.sharedEditor?.active && original
          ? sharedMaskedResult(activeLayer(), original.canvas, pixels, bounds.left, bounds.top)
          : undefined;
      remember(state, edit);
      renderDocument();
      renderLayers();
    },
  };
}
