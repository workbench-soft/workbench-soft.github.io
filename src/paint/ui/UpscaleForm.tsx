import { SeedVR2Fields, UpscaleModelFields } from './UpscaleModelFields';
import { UpscaleModelManager } from './UpscaleModelManager';

import { dispatchUpscaleAction } from '../../../public/paint/modules/upscale-actions.js';
import type { UpscaleActions, UpscaleModelView } from './upscale-dialog-types';

// Stable preview and fields retain worker/controller state across dialog reopen.
export function UpscaleForm({ actions, modelView }: { actions: UpscaleActions; modelView: UpscaleModelView }) {
  return (
    <form
      id="upscaleForm"
      data-paint-react=""
      onClick={(event) => {
        if (event.target instanceof HTMLElement) dispatchUpscaleAction(actions, 'click', event.target.id);
      }}
      onInput={(event) => {
        if (event.target instanceof HTMLElement) dispatchUpscaleAction(actions, 'input', event.target.id);
      }}
      onChange={(event) => {
        if (event.target instanceof HTMLElement) dispatchUpscaleAction(actions, 'change', event.target.id);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        void actions.start();
      }}
    >
      <UpscaleModelFields />
      <UpscaleModelManager view={modelView} />
      <SeedVR2Fields />
      <p className="guide" id="upscaleDimensions" />
      <p className="guide" id="upscaleStatus" role="status" aria-live="polite" />
      <progress id="upscaleProgress" max={1} value={0} aria-label="Upscaling progress" hidden />
      <canvas id="upscalePreview" role="img" aria-label="Upscaling result preview" hidden />
      <p id="upscalePreviewLabel" className="guide" hidden>
        Preview: enhanced image
      </p>
      <div className="dialog-actions">
        <button id="upscaleClose" type="button">
          Close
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
        <button id="upscaleStart" className="primary" type="submit">
          Upscale
        </button>
      </div>
    </form>
  );
}
