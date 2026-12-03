import { useSyncExternalStore } from 'react';
import { SeedVR2Fields, UpscaleModelFields } from './UpscaleModelFields';
import { UpscaleModelManager } from './UpscaleModelManager';
import { UpscaleFeedback } from './UpscaleFeedback';
import { UpscaleResult } from './UpscaleResult';

import type {
  UpscaleActions,
  UpscaleFeedbackView,
  UpscaleModelView,
  UpscaleResultView,
  UpscaleSettingsView,
} from './upscale-dialog-types';

// Stable preview and fields retain worker/controller state across dialog reopen.
type Props = {
  actions: UpscaleActions;
  modelView: UpscaleModelView;
  feedback: UpscaleFeedbackView;
  settings: UpscaleSettingsView;
  result: UpscaleResultView;
};

export function UpscaleForm({ actions, modelView, feedback, settings, result }: Props) {
  const state = useSyncExternalStore(settings.subscribe, settings.getSnapshot, settings.getSnapshot);
  return (
    <form
      id="upscaleForm"
      data-paint-react=""
      onSubmit={(event) => {
        event.preventDefault();
        void actions.start();
      }}
    >
      <UpscaleModelFields state={state} setOption={actions.setOption} />
      <UpscaleModelManager view={modelView} actions={actions} />
      <SeedVR2Fields state={state} setOption={actions.setOption} />
      <UpscaleFeedback view={feedback} />
      <UpscaleResult view={result} actions={actions} settings={state} />
    </form>
  );
}
