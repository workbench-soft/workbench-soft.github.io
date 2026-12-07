import type { CSSProperties } from 'preact';
import type { PanelId } from '../../kinetic/panel-model.ts';
import type { PanelController } from '../../kinetic/panel-controller.ts';
import { PlacementRailMount } from './PlacementRailMount.tsx';
import { HistoryMount } from './HistoryMount.tsx';

export type PanelActions = {
  toggle: (id: PanelId) => void;
  close: (id: PanelId) => void;
  resize: (id: PanelId, event: PointerEvent) => void;
  resizeKey: (id: PanelId, event: KeyboardEvent) => void;
  swipe: (id: PanelId, event: PointerEvent) => void;
};
export const panelName = (id: PanelId) => (id === 'library' ? 'Parts' : 'Inspector');
type Props = { id: PanelId; model: PanelController['model']; actions?: PanelActions };

export function PanelHeader({ id, actions, compact = false }: Pick<Props, 'id' | 'actions'> & { compact?: boolean }) {
  const Heading = id === 'library' ? 'h1' : 'h2';
  return (
    <div class="panel-header">
      <div class="panel-grip" aria-hidden="true" onPointerDown={(e) => actions?.swipe(id, e)} />
      <Heading id={id + '-title'} tabIndex={-1}>
        {id === 'library' ? 'Parts library' : 'Inspector'}
      </Heading>
      <button
        id={'close-' + id}
        type="button"
        aria-label={compact ? 'Back to mechanism — close ' + panelName(id) : 'Close ' + panelName(id)}
        onClick={() => actions?.close(id)}
      >
        {compact ? 'Back to mechanism' : 'Close'}
      </button>
    </div>
  );
}

// The ARIA window-splitter is focusable; a native thematic hr is non-interactive.
/* oxlint-disable jsx-a11y/prefer-tag-over-role */
export function PanelSeparator({ id, model, actions }: Props) {
  return (
    <div
      id={id + '-resizer'}
      class="panel-resizer"
      data-panel={id}
      role="separator"
      tabIndex={0}
      hidden={model.compact || !model.visible[id]}
      aria-orientation="vertical"
      aria-labelledby={id + '-title'}
      title="Drag or use the arrow keys to resize. Enter closes this panel."
      aria-controls={id + '-panel'}
      aria-valuemin={model.limits[id].min}
      aria-valuemax={model.limits[id].max}
      aria-valuenow={model.widths[id]}
      aria-valuetext={model.widths[id] + ' pixels'}
      onPointerDown={(e) => actions?.resize(id, e)}
      onKeyDown={(e) => actions?.resizeKey(id, e)}
    />
  );
}
/* oxlint-enable jsx-a11y/prefer-tag-over-role */

export function PanelControls({ model, actions }: Omit<Props, 'id'>) {
  return (
    <nav
      id="panel-controls"
      class="panel-controls"
      data-narrow={model.canvasWidth <= 380}
      aria-label="Workshop panels and edit history"
    >
      <HistoryMount />
      {(['library', 'inspector'] as const).map((id) => (
        <button
          key={id}
          id={'toggle-' + id}
          type="button"
          aria-controls={id + '-panel'}
          aria-expanded={model.visible[id]}
          onClick={() => actions?.toggle(id)}
        >
          {id === 'library' && <span aria-hidden="true">＋ </span>}
          {panelName(id)}
        </button>
      ))}
      <PlacementRailMount />
    </nav>
  );
}

export function panelStyle(model: PanelController['model']): CSSProperties {
  return {
    '--library-width': model.widths.library + 'px',
    '--inspector-width': model.widths.inspector + 'px',
    '--panel-drag-y': model.offset + 'px',
    top: model.top + 'px',
    ...(model.height === null ? {} : { height: model.height + 'px' }),
  };
}
