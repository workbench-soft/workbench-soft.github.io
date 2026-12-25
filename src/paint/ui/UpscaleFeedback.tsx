import { useSyncExternalStore } from 'react';
import type { UpscaleFeedbackView } from './upscale-dialog-types';
import { translate } from './translate';
import { uiText } from './ui-text';

export function UpscaleFeedback({ view }: { view: UpscaleFeedbackView }) {
  const text = uiText().upscale;
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot, view.getSnapshot);
  return (
    <>
      <p className="guide" id="upscaleDimensions" data-paint-react="">
        {translate(state.dimensions).text}
      </p>
      <p className="guide" id="upscaleStatus" role="status" aria-live="polite" data-paint-react="">
        {translate(state.status).text}
      </p>
      <progress
        id="upscaleProgress"
        max={1}
        value={state.progress ?? undefined}
        aria-label={text.progress}
        hidden={!state.running}
      />
    </>
  );
}
