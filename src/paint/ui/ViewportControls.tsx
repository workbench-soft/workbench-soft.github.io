import { Maximize, Minus, Plus } from 'lucide-react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { resultCopy } from './result-copy';
import { SpokenResult } from './SpokenResult';
import { fill, uiText } from './ui-text';
import type { ViewportPort, ViewportState } from './viewport-types';
import { viewportPresentation } from '../../../public/paint/modules/viewport-command-port.js';

type Props = { port: ViewportPort; store: StoreApi<ViewportState> };

export function ViewportControls({ port, store }: Props) {
  const percent = useStore(store, (state) => state.percent);
  const canZoomIn = useStore(store, (state) => state.canZoomIn);
  const canZoomOut = useStore(store, (state) => state.canZoomOut);
  const wheelMode = useStore(store, (state) => state.wheelMode);
  return (
    <>
      <ViewportButtons state={{ percent, canZoomIn, canZoomOut, wheelMode }} commands={port.commands} />
      <SpokenResult result={fill(resultCopy().zoom, percent)} />
    </>
  );
}

type ButtonProps = { state?: ViewportState; commands?: ViewportPort['commands'] };

// The static shell and live React root share markup; only the live root owns React events.
export function ViewportButtons({ state = viewportPresentation(1, 'zoom'), commands }: ButtonProps) {
  const text = uiText().dialog;
  const { percent, canZoomIn, canZoomOut, wheelMode } = state;
  const reactOwner = commands ? '' : undefined;
  const wheelLabel = wheelMode === 'zoom' ? text.wheelZoom : text.wheelPan;
  const wheelTitle = wheelMode === 'zoom' ? text.wheelZoomHint : text.wheelPanHint;
  return (
    <>
      <button
        id="minus"
        type="button"
        data-paint-react={reactOwner}
        aria-label={text.zoomOut}
        disabled={!canZoomOut}
        onClick={commands?.zoomOut}
      >
        <Minus aria-hidden="true" />
      </button>
      <button
        id="zoom"
        type="button"
        data-paint-react={reactOwner}
        aria-label={fill(text.actual, percent)}
        title={text.actualHint}
        onClick={commands?.actualSize}
      >
        {percent}%
      </button>
      <button
        id="plus"
        type="button"
        data-paint-react={reactOwner}
        aria-label={text.zoomIn}
        disabled={!canZoomIn}
        onClick={commands?.zoomIn}
      >
        <Plus aria-hidden="true" />
      </button>
      <button
        id="wheelMode"
        type="button"
        data-paint-react={reactOwner}
        aria-label={fill(text.wheelChange, wheelLabel)}
        title={wheelTitle}
        onClick={commands?.toggleWheelMode}
      >
        {wheelLabel}
      </button>
      <button
        id="fit"
        type="button"
        data-paint-react={reactOwner}
        aria-label={text.fit}
        title={text.fitHint}
        onClick={commands?.fit}
      >
        <Maximize aria-hidden="true" />
        <span>{text.fit}</span>
      </button>
    </>
  );
}
