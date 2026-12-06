import { inpaint } from './state-inpaint.js';

export function refreshInpaintAvailability() {
  if (location.hostname !== '127.0.0.1') return;
  const controller = new AbortController();
  inpaint.aiStatusRequest = controller;
  fetch('/paint/ai/status', { cache: 'no-store', signal: controller.signal })
    .then(async (response) => {
      const unavailable = 'Start the local Paint launcher with the shared Workbench runner token from the vault.';
      if (!response.ok) throw new Error(unavailable);
      const result: unknown = await response.json();
      if (!result || typeof result !== 'object' || !('available' in result) || !result.available)
        throw new Error(unavailable);
      if (inpaint.aiStatusRequest === controller && inpaint.aiDialog.open) {
        const { mode } = inpaint.aiFormState.getSnapshot();
        inpaint.aiFormState.update({
          geminiAvailable: true,
          mode: !inpaint.aiRequest && inpaint.aiFloating && mode === 'local' ? 'gemini' : mode,
        });
      }
    })
    .catch((error: unknown) => {
      if (inpaint.aiStatusRequest === controller && inpaint.aiDialog.open)
        inpaint.aiFormState.update({
          geminiReason: error instanceof Error && error.message ? error.message : 'Private Gemini is unavailable.',
        });
    })
    .finally(() => {
      if (inpaint.aiStatusRequest === controller) inpaint.aiStatusRequest = null;
    });
}
