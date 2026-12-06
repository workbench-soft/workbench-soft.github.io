import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { drawUpscalePreview } from '../../../public/paint/modules/upscale-result-view.js';
import type { UpscaleActions, UpscaleResultView, UpscaleSettingsState } from './upscale-dialog-types';

type Props = { view: UpscaleResultView; actions: UpscaleActions; settings: UpscaleSettingsState };

export function UpscaleResult({ view, actions, settings }: Props) {
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot, view.getSnapshot);
  const canvas = useRef<HTMLCanvasElement>(null);
  const source = state.showingOriginal ? state.original : state.result;
  useLayoutEffect(() => {
    if (canvas.current) drawUpscalePreview(canvas.current, source);
  }, [source]);
  return (
    <>
      <canvas
        ref={canvas}
        id="upscalePreview"
        data-paint-react=""
        role="img"
        aria-label="Upscaling result preview"
        hidden={!state.result}
      />
      <p id="upscalePreviewLabel" className="guide" hidden={!state.result}>
        {state.showingOriginal ? 'Preview: original image' : 'Preview: enhanced image'}
      </p>
      <div className="dialog-actions">
        <button id="upscaleClose" type="button" onClick={actions.close}>
          {settings.running ? 'Cancel' : 'Close'}
        </button>
        <button id="upscaleCompare" type="button" hidden={!state.original || !state.result} onClick={actions.compare}>
          {state.showingOriginal ? 'Show enhanced' : 'Show original'}
        </button>
        <button id="upscaleUse" type="button" hidden={!state.canUse} onClick={actions.use}>
          Open as new image
        </button>
        <button id="upscaleSave" type="button" hidden={!state.result} onClick={actions.save}>
          Save PNG
        </button>
        <button id="upscaleStart" className="primary" type="submit" disabled={settings.startDisabled}>
          Upscale
        </button>
      </div>
    </>
  );
}
