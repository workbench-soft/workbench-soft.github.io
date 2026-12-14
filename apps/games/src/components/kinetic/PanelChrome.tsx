import { LibraryExpansion } from './LibraryExpansion.tsx';
import { PanelGrip } from './PanelGrip.tsx';
import type { PanelId } from '../../kinetic/panel-model.ts';
import type { PanelController } from '../../kinetic/panel-controller.ts';
import { PlacementRailMount } from './PlacementRailMount.tsx';
import { HistoryMount } from './HistoryMount.tsx';
import { fill } from '../../kinetic/i18n/define.ts';
import { partsPanelCopy } from './parts-panel-copy.ts';
export { panelStyle } from './panel-style.ts';
export type PanelActions = {
  toggle: (id: PanelId) => void;
  close: (id: PanelId) => void;
  resize: (id: PanelId, event: PointerEvent) => void;
  resizeKey: (id: PanelId, event: KeyboardEvent) => void;
  swipe: (id: PanelId, event: PointerEvent) => void;
};
export const panelName = (id: PanelId) => (id === 'library' ? partsPanelCopy().parts : partsPanelCopy().inspector);
type Props = { id: PanelId; model: PanelController['model']; actions?: PanelActions };

export function PanelHeader({ id, actions, compact = false }: Pick<Props, 'id' | 'actions'> & { compact?: boolean }) {
  const Heading = id === 'library' ? 'h1' : 'h2';
  const t = partsPanelCopy();
  return (
    <div class="panel-header" lang={t.lang}>
      <PanelGrip onSwipe={(event) => actions?.swipe(id, event)} />
      <Heading id={id + '-title'} tabIndex={-1}>
        {id === 'library' ? t.library : t.inspector}
      </Heading>
      {compact && id === 'library' && <LibraryExpansion />}
      <button
        id={'close-' + id}
        type="button"
        aria-label={fill(compact ? t.backClose : t.closeNamed, { name: panelName(id) })}
        onClick={() => actions?.close(id)}
      >
        {compact ? t.back : t.close}
      </button>
    </div>
  );
}

// The ARIA window-splitter is focusable; a native thematic hr is non-interactive.
/* oxlint-disable jsx-a11y/prefer-tag-over-role */
export function PanelSeparator({ id, model, actions }: Props) {
  const t = partsPanelCopy();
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
      title={t.resize}
      lang={t.lang}
      aria-controls={id + '-panel'}
      aria-valuemin={model.limits[id].min}
      aria-valuemax={model.limits[id].max}
      aria-valuenow={model.widths[id]}
      aria-valuetext={fill(t.pixels, { n: model.widths[id] })}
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
      aria-label={partsPanelCopy().panels}
    >
      <PanelToggle id="library" model={model} actions={actions} />
      <HistoryMount />
      <PanelToggle id="inspector" model={model} actions={actions} />
      <PlacementRailMount />
      <output id="mission-attempt-announcement" aria-live="polite" aria-atomic="true"></output>
    </nav>
  );
}

function PanelToggle({ id, model, actions }: Props) {
  return (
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
  );
}
