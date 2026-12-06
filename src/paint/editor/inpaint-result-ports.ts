import type { InpaintPorts } from './inpaint-types';
import { inpaint } from './state-inpaint.js';
import { clearMask } from './selection-state.js';
import { say } from './tool-settings.js';

export function createInpaintResultPorts(): Pick<InpaintPorts, 'complete'> {
  return {
    complete(gemini) {
      clearMask();
      inpaint.aiDialog.close();
      say((gemini ? 'Gemini fill' : 'Local repair') + ' applied. Undo restores the original.');
    },
  };
}
