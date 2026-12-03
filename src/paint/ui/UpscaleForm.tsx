import { useSyncExternalStore } from 'react';
import { SeedVR2Fields, UpscaleModelFields } from './UpscaleModelFields';
import { UpscaleModelManager } from './UpscaleModelManager';
import { UpscaleFeedback } from './UpscaleFeedback';

import { dispatchUpscaleAction } from '../../../public/paint/modules/upscale-actions.js';
import type {
  UpscaleActions,
  UpscaleFeedbackView,
  UpscaleModelView,
  UpscaleSettingsView,
} from './upscale-dialog-types';

// Stable preview and fields retain worker/controller state across dialog reopen.
type Props = {
  actions: UpscaleActions;
  modelView: UpscaleModelView;
  feedback: UpscaleFeedbackView;
  settings: UpscaleSettingsView;
};

export function UpscaleForm({ actions, modelView, feedback, settings }: Props) {
  const state = useSyncExternalStore(settings.subscribe, settings.getSnapshot);
  return (
    <form
      id="upscaleForm"
      data-paint-react=""
      onClick={(event) => {
        if (event.target instanceof HTMLElement) dispatchUpscaleAction(actions, 'click', event.target.id);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        void actions.start();
      }}
    >
      <UpscaleModelFields state={state} setOption={actions.setOption} />
      <UpscaleModelManager view={modelView} />
      <SeedVR2Fields state={state} setOption={actions.setOption} />
      <UpscaleFeedback view={feedback} />
      <canvas id="upscalePreview" role="img" aria-label="Upscaling result preview" hidden />
      <p id="upscalePreviewLabel" className="guide" hidden>
        Preview: enhanced image
      </p>
      <div className="dialog-actions">
        <button id="upscaleClose" type="button">
          {state.running ? 'Cancel' : 'Close'}
        </button>
        <button id="upscaleCompare" type="button" hidden>
          Show original
        </button>
        <button id="upscaleUse" type="button" hidden>
          Open as new image
        </button>
        <button id="upscaleSave" type="button" hidden>
          Save PNG
        </button>
        <button id="upscaleStart" className="primary" type="submit" disabled={state.startDisabled}>
          Upscale
        </button>
      </div>
    </form>
  );
}
