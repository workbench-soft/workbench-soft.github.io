import { inpaint } from './state-inpaint.js';
import { surfaces } from './state-surfaces.js';

function stopGeneration() {
  if (inpaint.aiRequest) inpaint.aiRequest.abort();
  inpaint.aiRequest = null;
  const release = inpaint.aiRelease;
  inpaint.aiRelease = null;
  inpaint.aiFormState.update({ busy: false, preview: null });
  return release;
}

export function cancelAi() {
  if (inpaint.aiStatusRequest) inpaint.aiStatusRequest.abort();
  inpaint.aiStatusRequest = null;
  const release = stopGeneration();
  inpaint.aiDialog.close();
  release?.();
}

/** Drops a running or reviewed repair at once and keeps the dialog open with the reason. */
export function interruptInpaint(status: string) {
  if (!inpaint.aiRequest) return;
  const release = stopGeneration();
  inpaint.aiFormState.update({ status });
  release?.();
}

export function discardFloatingReview() {
  if (!inpaint.aiFloating || !inpaint.aiFormState?.getSnapshot().preview) return;
  const release = stopGeneration();
  inpaint.aiFormState.update({ status: 'Preview discarded. Repair again after editing the mask.' });
  release?.();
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
