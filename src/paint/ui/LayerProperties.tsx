import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { LayerControlsPort, LayerControlsState } from './layer-controls-types';

type Props = {
  port: LayerControlsPort;
  store: StoreApi<LayerControlsState>;
  blendLabel: HTMLElement;
  opacityLabel: HTMLElement;
};

export function LayerProperties({ port, store, blendLabel, opacityLabel }: Props) {
  const blend = useStore(store, (state) => state.blend);
  const opacity = useStore(store, (state) => state.opacity);
  const slider = useRef<HTMLInputElement>(null);
  const { commands } = port;
  useEffect(() => {
    const input = slider.current;
    if (!input) return;
    input.addEventListener('change', commands.commitOpacity);
    return () => input.removeEventListener('change', commands.commitOpacity);
  }, [commands]);

  return (
    <>
      {createPortal(
        <>
          Blend
          <select
            id="layerBlend"
            data-paint-react=""
            value={blend}
            onChange={(event) => commands.setBlend(event.currentTarget.value)}
          >
            {commands.blends.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </>,
        blendLabel,
      )}
      {createPortal(
        <>
          Layer opacity <output id="layerOpacityValue">{opacity}%</output>
          <input
            ref={slider}
            id="layerOpacity"
            data-paint-react=""
            type="range"
            min={0}
            max={100}
            value={opacity}
            onChange={(event) => commands.setOpacity(event.currentTarget.valueAsNumber)}
            onBlur={commands.commitOpacity}
          />
        </>,
        opacityLabel,
      )}
    </>
  );
}
