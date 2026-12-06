import { inpaint } from './state-inpaint.js';
import { surfaces } from './state-surfaces.js';

export function cancelAi() {
  if (inpaint.aiStatusRequest) inpaint.aiStatusRequest.abort();
  inpaint.aiStatusRequest = null;
  if (inpaint.aiRequest) inpaint.aiRequest.abort();
  inpaint.aiRequest = null;
  inpaint.aiFormState.update({ busy: false, preview: null });
  inpaint.aiDialog.close();
}

export function initializeInpaintDialog() {
  inpaint.nativeAiDialog?.addEventListener(
    'keydown',
    (event) => {
      if (inpaint.aiFloating && event.key === 'Escape') {
        event.preventDefault();
        cancelAi();
        surfaces.stage.focus({ preventScroll: true });
      }
    },
    { signal: inpaint.nativeAiEvents.signal },
  );
  inpaint.nativeAiDialog?.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      cancelAi();
    },
    { signal: inpaint.nativeAiEvents.signal },
  );
}
