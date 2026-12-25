import type { UpscaleActions, UpscaleSettingsState } from './upscale-dialog-types';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

type Props = { state: UpscaleSettingsState; setOption: UpscaleActions['setOption'] };

export function UpscaleModelFields({ state, setOption }: Props) {
  const text = uiText().upscale;
  return (
    <>
      <label>
        {text.model}
        <select
          id="upscaleModel"
          aria-describedby="upscaleProcessingLocation"
          value={state.model}
          disabled={state.busy}
          onChange={(e) => setOption('model', e.target.value)}
        >
          <option value="photo">{text.photo}</option>
          <option value="video">{text.video}</option>
          <option value="general">{text.general}</option>
          <option id="seedvr2Option" value="seedvr2" hidden={!state.seedVisible} disabled={!state.seedAvailable}>
            {text.seed}
          </option>
        </select>
      </label>
      <p id="upscaleProcessingLocation" className="guide" role="status">
        {state.model === 'seedvr2' ? text.seedPlace : text.localPlace}
      </p>
      <label id="upscaleFactorField" hidden={state.model === 'seedvr2'}>
        {text.factor}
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
  const text = uiText().upscale;
  return (
    <>
      <p id="seedvr2Availability" className="guide" hidden={!state.seedVisible || state.seedAvailable}>
        {state.seedReason ? fill(text.seedReason, translate(state.seedReason).text) : ''}
      </p>
      <div id="seedvr2Settings" hidden={state.model !== 'seedvr2'}>
        <label>
          {text.shortEdge}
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
          {text.longEdge}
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
          {text.half}
        </label>
        <p className="guide">{text.seedHelp}</p>
      </div>
    </>
  );
}
