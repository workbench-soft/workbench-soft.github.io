import type { CSSProperties } from 'preact';
import type { PanelController } from '../../kinetic/panel-controller.ts';

/** Panel widths, drag offset and height as CSS custom properties. */
export function panelStyle(model: PanelController['model']): CSSProperties {
  return {
    '--library-width': model.widths.library + 'px',
    '--inspector-width': model.widths.inspector + 'px',
    '--panel-drag-y': model.offset + 'px',
    top: model.top + 'px',
    ...(model.height === null ? {} : { height: model.height + 'px' }),
  };
}
