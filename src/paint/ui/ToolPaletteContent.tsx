import { Fragment, type ReactNode } from 'react';
import { toolGroups, toolShortcut, type ToolItem } from './tool-palette-items';
import { groupText, paletteCopy, toolText } from './palette-copy';

type ButtonProps = {
  item: ToolItem;
  active: boolean;
  sampling?: boolean;
  run?: (focusCanvas: boolean) => void;
};

// The initial shell and interactive palette share exactly the same tool presentation.
export function ToolPaletteButton({ item, active, sampling = false, run }: ButtonProps) {
  const shortcut = toolShortcut(item.id);
  const upscale = item.id === 'upscale';
  const [label, hint] = toolText(item.id);
  const title = shortcut ? `${hint} · ${shortcut}` : hint;
  return (
    <button
      type="button"
      id={upscale ? 'upscale' : item.id === 'inpaint' ? 'aiInpaint' : undefined}
      data-tool={upscale ? undefined : item.id}
      data-paint-react={run ? '' : undefined}
      data-sampling={item.id === 'clone' ? String(sampling) : undefined}
      aria-pressed={upscale ? undefined : active}
      aria-label={title}
      aria-keyshortcuts={shortcut}
      title={title}
      onClick={run ? (event) => run(event.detail > 0) : undefined}
    >
      <item.icon aria-hidden="true" strokeWidth={1.6} />
      <span>{label}</span>
      {shortcut && item.id !== 'inpaint' && <kbd>{shortcut}</kbd>}
    </button>
  );
}

export function ToolPaletteContent({ renderTool }: { renderTool: (item: ToolItem) => ReactNode }) {
  return toolGroups.map((group) => (
    <Fragment key={group.name}>
      <small>{groupText(group.name)}</small>
      {group.items.map(renderTool)}
    </Fragment>
  ));
}

export function PaintTools() {
  return (
    <nav className="tools" aria-label={paletteCopy().palette} data-paint-shell="tools">
      <ToolPaletteContent
        renderTool={(item) => <ToolPaletteButton key={item.id} item={item} active={item.id === 'brush'} />}
      />
    </nav>
  );
}
