import type { InpaintPorts } from './inpaint-types';
import { inpaint } from './state-inpaint.js';
import { clearMask } from './selection-state.js';
import { say } from './tool-settings.js';
import { surfaces } from './state-surfaces.js';

export function createInpaintResultPorts(): Pick<
  InpaintPorts,
  'ownerDocument' | 'review' | 'complete'
> {
  const ownerDocument = surfaces.stage.ownerDocument;
  return {
    ownerDocument,
    async review(input) {
      const module: typeof import('../engine/inpaint-preview.js') = await import(
        new URL('./modules/inpaint-preview.js', location.href).href
      );
      return module.reviewInpaint(input, ownerDocument.documentElement.lang, (preview, status) => {
        inpaint.aiFormState.update({ preview, status });
      });
    },
    complete(gemini) {
      clearMask();
      inpaint.aiDialog.close();
      say((gemini ? 'Gemini fill' : 'Local repair') + ' applied. Undo restores the original.');
    },
  };
}
