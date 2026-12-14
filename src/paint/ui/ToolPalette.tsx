import { memo } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { ToolPaletteContent, ToolPaletteButton } from './ToolPaletteContent';
import type { ToolItem } from './tool-palette-items';
import type { ToolPalettePort, ToolPaletteState } from './tool-palette-types';

type Props = { port: ToolPalettePort; store: StoreApi<ToolPaletteState> };

const ToolButton = memo(function ToolButton({ item, port, store }: Props & { item: ToolItem }) {
  const active = useStore(store, (state) => state.active === item.id);
  const sampling = useStore(store, (state) => ['clone', 'healing'].includes(item.id) && state.sampling);
  return (
    <ToolPaletteButton
      item={item}
      active={active}
      sampling={sampling}
      run={(focusCanvas) =>
        item.id === 'upscale' ? port.commands.upscale() : port.commands.activate(item.id, focusCanvas)
      }
    />
  );
});

export function ToolPalette(props: Props) {
  return <ToolPaletteContent renderTool={(item) => <ToolButton key={item.id} item={item} {...props} />} />;
}
