import type { UpscaleFeedbackState } from '../ui/upscale-dialog-types';

type FeedbackKey = keyof UpscaleFeedbackState;
type FeedbackLookup = {
  (id: 'upscaleDimensions' | 'upscaleStatus'): Pick<HTMLElement, 'textContent'> | null;
  (id: 'upscaleProgress'): Pick<HTMLProgressElement, 'hidden' | 'value' | 'removeAttribute'> | null;
};

export function createUpscaleFeedback(renderNative: (state: UpscaleFeedbackState) => void) {
  let state: UpscaleFeedbackState = { dimensions: '', status: '', running: false, progress: null };
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(patch: Partial<UpscaleFeedbackState>) {
      if ('progress' in patch) {
        const value = patch.progress;
        patch = { ...patch, progress: Number.isFinite(value) ? Math.max(0, Math.min(1, value!)) : null };
      }
      if (Object.keys(patch).every((key) => Object.is(state[key as FeedbackKey], patch[key as FeedbackKey]))) return;
      state = { ...state, ...patch };
      if (listeners.size) {
        for (const listener of listeners) listener();
      } else renderNative(state);
    },
  };
}

export function renderNativeUpscaleFeedback($: FeedbackLookup, state: UpscaleFeedbackState) {
  $('upscaleDimensions')!.textContent = state.dimensions;
  $('upscaleStatus')!.textContent = state.status;
  const progress = $('upscaleProgress')!;
  progress.hidden = !state.running;
  if (state.progress === null) progress.removeAttribute('value');
  else progress.value = state.progress;
}
