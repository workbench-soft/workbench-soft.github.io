import { memo } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { ToolPaletteContent, ToolPaletteButton } from './ToolPaletteContent';
import { openLiquify } from './liquify-opener';
import type { ToolItem } from './tool-palette-items';
import type { ToolPalettePort, ToolPaletteState } from './tool-palette-types';

type Props = { port: ToolPalettePort; store: StoreApi<ToolPaletteState> };

const ToolButton = memo(function ToolButton({ item, port, store }: Props & { item: ToolItem }) {
  const active = useStore(store, (state) => state.active === item.id);
  const sampling = useStore(store, (state) => item.id === 'clone' && state.sampling);
  return (
    <ToolPaletteButton
      item={item}
      active={active}
      sampling={sampling}
      run={(focusCanvas, button) => {
        if (item.id === 'upscale') port.commands.upscale();
        else if (item.id === 'liquify') openLiquify(button);
        else port.commands.activate(item.id, focusCanvas);
      }}
    />
  );
});

export function ToolPalette(props: Props) {
  return <ToolPaletteContent renderTool={(item) => <ToolButton key={item.id} item={item} {...props} />} />;
}
