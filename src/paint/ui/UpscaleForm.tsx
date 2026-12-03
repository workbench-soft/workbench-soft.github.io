import { SeedVR2Fields, UpscaleModelFields } from './UpscaleModelFields';
import { UpscaleModelManager } from './UpscaleModelManager';

// Stable uncontrolled nodes are a temporary boundary for the existing worker controller.
export function UpscaleForm() {
  return (
    <form id="upscaleForm" data-paint-react="">
      <UpscaleModelFields />
      <UpscaleModelManager />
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
