import type { UpscaleActions, UpscaleSettingsState } from './upscale-dialog-types';

type Props = { state: UpscaleSettingsState; setOption: UpscaleActions['setOption'] };

export function UpscaleModelFields({ state, setOption }: Props) {
  return (
    <>
      <label>
        Model
        <select
          id="upscaleModel"
          aria-describedby="upscaleProcessingLocation"
          value={state.model}
          disabled={state.busy}
          onChange={(e) => setOption('model', e.target.value)}
        >
          <option value="photo">Photo — Real-ESRGAN x4plus (high quality)</option>
          <option value="video">Video / artwork — AnimeVideo v3</option>
          <option value="general">General — Real-ESRGAN v3 (fast)</option>
          <option id="seedvr2Option" value="seedvr2" hidden={!state.seedVisible} disabled={!state.seedAvailable}>
            SeedVR2 3B (private ComfyUI, highest detail)
          </option>
        </select>
      </label>
      <p id="upscaleProcessingLocation" className="guide" role="status">
        {state.model === 'seedvr2'
          ? 'Private processing: your image is sent to your configured ComfyUI instance.'
          : 'Local processing: your image stays on this device. Model files may need to be downloaded.'}
      </p>
      <label id="upscaleFactorField" hidden={state.model === 'seedvr2'}>
        Enlargement
        <select
          id="upscaleFactor"
          value={state.factor}
          disabled={state.busy}
          onChange={(e) => setOption('factor', e.target.value)}
        >
          <option value="2">2×</option>
          <option value="4">4×</option>
        </select>
      </label>
    </>
  );
}

export function SeedVR2Fields({ state, setOption }: Props) {
  return (
    <>
      <p id="seedvr2Availability" className="guide" hidden={!state.seedVisible || state.seedAvailable}>
        {state.seedReason ? 'Private SeedVR2: ' + state.seedReason : ''}
      </p>
      <div id="seedvr2Settings" hidden={state.model !== 'seedvr2'}>
        <label>
          Target short edge (px)
          <input
            id="seedvr2Resolution"
            type="number"
            min={16}
            max={4096}
            value={state.resolution}
            disabled={state.busy}
            onChange={(e) => setOption('resolution', e.target.value)}
          />
        </label>
        <label>
          Maximum long edge (px)
          <input
            id="seedvr2Maximum"
            type="number"
            min={16}
            max={4096}
            value={state.maximum}
            disabled={state.busy}
            onChange={(e) => setOption('maximum', e.target.value)}
          />
        </label>
        <label className="check">
          <input
            id="seedvr2Half"
            type="checkbox"
            checked={state.half}
            disabled={state.busy}
            onChange={(e) => setOption('half', e.target.checked)}
          />{' '}
          Pre-resize to 50% with Lanczos (reference workflow)
        </label>
        <p className="guide">
          Uses your ComfyUI SeedVR2 3B Q4_K_M and VAE. The image is sent to your configured ComfyUI instance.
          Transparency is restored from the original image after SeedVR2 processing.
        </p>
      </div>
    </>
  );
}
