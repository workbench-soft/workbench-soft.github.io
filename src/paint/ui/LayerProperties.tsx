import { useEffect, useRef } from 'react';
import type { Ref } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { LayerControlsPort, LayerControlsState } from './layer-controls-types';
import { layerBlends } from '../../../public/paint/modules/layer-commands.js';
import { blendText } from './blend-text';
import { uiText } from './ui-text';

type Props = {
  port: LayerControlsPort;
  store: StoreApi<LayerControlsState>;
};

export function LayerProperties({ port, store }: Props) {
  const blend = useStore(store, (state) => state.blend);
  const opacity = useStore(store, (state) => state.opacity);
  const enabled = useStore(store, (state) => state.canEditProperties !== false);
  const slider = useRef<HTMLInputElement>(null);
  const { commands } = port;
  useEffect(() => {
    const input = slider.current;
    if (!input) return;
    input.addEventListener('change', commands.commitOpacity);
    return () => input.removeEventListener('change', commands.commitOpacity);
  }, [commands]);

  return <LayerFields blend={blend} opacity={opacity} enabled={enabled} commands={commands} slider={slider} />;
}

type FieldProps = {
  blend?: string;
  opacity?: number;
  enabled?: boolean;
  commands?: LayerControlsPort['commands'];
  slider?: Ref<HTMLInputElement>;
};

export function LayerFields({ blend = 'source-over', opacity = 100, enabled = true, commands, slider }: FieldProps) {
  const owner = commands ? '' : undefined;
  const { layer } = uiText();
  return (
    <>
      <label>
        {layer.blend}
        <select
          id="layerBlend"
          disabled={!enabled}
          data-paint-react={owner}
          value={commands ? blend : undefined}
          defaultValue={commands ? undefined : blend}
          onChange={commands ? (event) => commands.setBlend(event.currentTarget.value) : undefined}
        >
          {(commands?.blends ?? layerBlends).map((option) => (
            <option key={option.value} value={option.value}>
              {blendText(option.value)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {layer.opacity} <output id="layerOpacityValue">{opacity}%</output>
        <input
          ref={slider}
          id="layerOpacity"
          disabled={!enabled}
          data-paint-react={owner}
          type="range"
          min={0}
          max={100}
          value={commands ? opacity : undefined}
          defaultValue={commands ? undefined : opacity}
          onChange={commands ? (event) => commands.setOpacity(event.currentTarget.valueAsNumber) : undefined}
          onBlur={commands?.commitOpacity}
        />
      </label>
    </>
  );
}
