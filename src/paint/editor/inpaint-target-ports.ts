import type { InpaintPorts } from './inpaint-types';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { makeCanvas } from './surfaces.js';
import { runLocalInpaint } from './inpaint-state.js';
import { prepareEdit, renderDocument, replaceActive } from './document-raster.js';
import { activeLayer } from './document-state.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import { clearEditableText } from '../engine/text-lifecycle.js';

const load = (name: string) => import(new URL(`./modules/${name}.js`, location.href).href);

export function createInpaintTargetPorts(): Pick<InpaintPorts, 'context' | 'generate' | 'generation' | 'commit'> {
  let masked: typeof import('../engine/shared-masked-result.js') | undefined;
  return {
    context: () => model.ctx,
    async generate(region, options, ports) {
      const module: typeof import('../engine/inpaint-generation.js') = await load('inpaint-generation');
      if (shared.sharedEditor?.active) masked = await load('shared-masked-result');
      if (!ports.current() || options.signal.aborted) return null;
      return module.generateInpaintRegion(region, options, ports);
    },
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
      async loadSeam() {
        const seam: typeof import('../../../public/paint/modules/inpaint-seam.js') = await load('inpaint-seam');
        return { seamRadius: seam.seamRadius, matchSeam: seam.matchInpaintSeam };
      },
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
          ? masked?.sharedMaskedResult(activeLayer(), original.canvas, pixels, bounds.left, bounds.top)
          : undefined;
      remember(state, edit);
      renderDocument();
      renderLayers();
    },
  };
}
