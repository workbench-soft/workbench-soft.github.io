import { InpaintForm } from './InpaintForm';
import { UpscaleForm } from './UpscaleForm';
import { createInpaintFormState } from '../../../public/paint/modules/inpaint-form-state.js';
import { createUpscaleSettings } from '../../../public/paint/modules/upscale-settings.js';
import { createUpscaleModelView } from '../../../public/paint/modules/upscale-model-view.js';
import { createUpscaleFeedback } from '../../../public/paint/modules/upscale-feedback.js';
import { createUpscaleResultView } from '../../../public/paint/modules/upscale-result-view.js';
import type { InpaintActions } from './inpaint-dialog-types';
import type { UpscaleActions } from './upscale-dialog-types';

const noop = () => {};
const inpaintActions: InpaintActions = {
  setMode: noop,
  setBlend: noop,
  setPrompt: noop,
  cancel: noop,
  generate: async () => {},
};
const upscaleActions: UpscaleActions = {
  setOption: noop,
  downloadAll: noop,
  cancelDownload: noop,
  persist: noop,
  deleteRuntime: noop,
  close: noop,
  compare: noop,
  save: noop,
  use: noop,
  start: noop,
};

// Server-render the same fields and defaults the engine uses. The live ports replace these closed dialogs.
export function PaintAiBootstrap() {
  return (
    <>
      <dialog id="aiDialog" aria-labelledby="aiTitle" data-paint-bootstrap="">
        <div className="eyebrow">Intelligent retouching</div>
        <h2 id="aiTitle">Inpaint selection</h2>
        <InpaintForm actions={inpaintActions} formState={createInpaintFormState(noop)} />
      </dialog>
      <dialog id="upscaleDialog" aria-labelledby="upscaleTitle" data-paint-bootstrap="">
        <div className="eyebrow">Neural super-resolution</div>
        <h2 id="upscaleTitle">AI upscale image</h2>
        <p className="guide">
          Enlarge the visible image with a neural model on this device. No image uploads or Gemini quota.
        </p>
        <UpscaleForm
          actions={upscaleActions}
          settings={createUpscaleSettings(noop)}
          feedback={createUpscaleFeedback(noop)}
          modelView={{ ...createUpscaleModelView(noop), activate: noop }}
          result={createUpscaleResultView(noop)}
        />
      </dialog>
    </>
  );
}
