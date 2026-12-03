import { Maximize, Minus, Plus } from 'lucide-react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { ViewportPort, ViewportState } from './viewport-types';

type Props = { port: ViewportPort; store: StoreApi<ViewportState> };

export function ViewportControls({ port, store }: Props) {
  const percent = useStore(store, (state) => state.percent);
  const canZoomIn = useStore(store, (state) => state.canZoomIn);
  const canZoomOut = useStore(store, (state) => state.canZoomOut);
  const wheelMode = useStore(store, (state) => state.wheelMode);
  const { commands } = port;
  const wheelLabel = wheelMode === 'zoom' ? 'Wheel: Zoom' : 'Wheel: Pan';
  const wheelTitle =
    wheelMode === 'zoom'
      ? 'Mouse wheel zooms. Click for trackpad-style scrolling.'
      : 'Scroll to pan; Ctrl/Command + scroll zooms. Click for mouse wheel zoom.';
  return (
    <>
      <button
        id="minus"
        type="button"
        data-paint-react=""
        aria-label="Zoom out"
        disabled={!canZoomOut}
        onClick={commands.zoomOut}
      >
        <Minus aria-hidden="true" />
      </button>
      <button
        id="zoom"
        type="button"
        data-paint-react=""
        aria-label="Actual size"
        title="Actual size (100%)"
        onClick={commands.actualSize}
      >
        {percent}%
      </button>
      <button
        id="plus"
        type="button"
        data-paint-react=""
        aria-label="Zoom in"
        disabled={!canZoomIn}
        onClick={commands.zoomIn}
      >
        <Plus aria-hidden="true" />
      </button>
      <button
        id="wheelMode"
        type="button"
        data-paint-react=""
        aria-label={wheelLabel + '. Click to change mode.'}
        title={wheelTitle}
        onClick={commands.toggleWheelMode}
      >
        {wheelLabel}
      </button>
      <button
        id="fit"
        type="button"
        data-paint-react=""
        aria-label="Fit"
        title="Fit canvas to workspace"
        onClick={commands.fit}
      >
        <Maximize aria-hidden="true" />
        <span>Fit</span>
      </button>
    </>
  );
}
