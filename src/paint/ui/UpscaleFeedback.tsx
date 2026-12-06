import { useSyncExternalStore } from 'react';
import type { UpscaleFeedbackView } from './upscale-dialog-types';

export function UpscaleFeedback({ view }: { view: UpscaleFeedbackView }) {
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot, view.getSnapshot);
  return (
    <>
      <p className="guide" id="upscaleDimensions" data-paint-react="">
        {state.dimensions}
      </p>
      <p className="guide" id="upscaleStatus" role="status" aria-live="polite" data-paint-react="">
        {state.status}
      </p>
      <progress
        id="upscaleProgress"
        max={1}
        value={state.progress ?? undefined}
        aria-label="Upscaling progress"
        hidden={!state.running}
      />
    </>
  );
}
