import { Fragment, memo } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { toolGroups, toolShortcut, type ToolItem } from './tool-palette-items';
import type { ToolPalettePort, ToolPaletteState } from './tool-palette-types';

type Props = { port: ToolPalettePort; store: StoreApi<ToolPaletteState> };

const ToolButton = memo(function ToolButton({ item, port, store }: Props & { item: ToolItem }) {
  const active = useStore(store, (state) => state.active === item.id);
  const sampling = useStore(store, (state) => item.id === 'clone' && state.sampling);
  const shortcut = toolShortcut(item.id);
  const upscale = item.id === 'upscale';
  return (
    <button
      type="button"
      id={upscale ? 'upscale' : item.id === 'inpaint' ? 'aiInpaint' : undefined}
      data-tool={upscale ? undefined : item.id}
      data-paint-react=""
      data-sampling={item.id === 'clone' ? String(sampling) : undefined}
      aria-pressed={upscale ? undefined : active}
      aria-label={item.title}
      aria-keyshortcuts={shortcut}
      title={item.title}
      onClick={(event) => (upscale ? port.commands.upscale() : port.commands.activate(item.id, event.detail > 0))}
    >
      <item.icon aria-hidden="true" strokeWidth={1.6} />
      <span>{item.label}</span>
      {shortcut && item.id !== 'inpaint' && <kbd>{shortcut}</kbd>}
    </button>
  );
});

export function ToolPalette(props: Props) {
  return toolGroups.map((group) => (
    <Fragment key={group.name}>
      <small>{group.name}</small>
      {group.items.map((item) => (
        <ToolButton key={item.id} item={item} {...props} />
      ))}
    </Fragment>
  ));
}
