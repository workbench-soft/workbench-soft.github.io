import { Fragment, type ReactNode } from 'react';
import { toolGroups, toolShortcut, type ToolItem } from './tool-palette-items';
import { groupText, paletteCopy, toolText } from './palette-copy';

type ButtonProps = {
  item: ToolItem;
  active: boolean;
  sampling?: boolean;
  run?: (focusCanvas: boolean, button: HTMLElement) => void;
};

const ids: Partial<Record<ToolItem['id'], string>> = {
  upscale: 'upscale',
  inpaint: 'aiInpaint',
  liquify: 'liquifyTool',
};

// The initial shell and interactive palette share exactly the same tool presentation.
export function ToolPaletteButton({ item, active, sampling = false, run }: ButtonProps) {
  const shortcut = toolShortcut(item.id);
  // These open a dialog and leave the current tool as it is.
  const dialog = item.id === 'upscale' || item.id === 'liquify';
  const [label, hint] = toolText(item.id);
  const badge = item.id !== 'inpaint' && shortcut;
  const title = shortcut ? `${hint} · ${shortcut}` : hint;
  return (
    <button
      type="button"
      id={ids[item.id]}
      data-tool={dialog ? undefined : item.id}
      data-paint-react={run ? '' : undefined}
      data-sampling={item.id === 'clone' ? String(sampling) : undefined}
      aria-pressed={dialog ? undefined : active}
      aria-label={badge ? `${label} ${badge}` : hint}
      aria-description={badge && hint !== label ? hint : undefined}
      aria-keyshortcuts={shortcut}
      title={title}
      onClick={run ? (event) => run(event.detail > 0, event.currentTarget) : undefined}
    >
      <item.icon aria-hidden="true" strokeWidth={1.6} />
      <span>{label}</span> {badge && <kbd>{badge}</kbd>}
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
