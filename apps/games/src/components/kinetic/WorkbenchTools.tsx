import type { ToolbarModel, ViewAction } from '../../kinetic/toolbar-model.ts';
import { viewControlsCopy } from '../../kinetic/view-controls-copy.ts';
import { ViewOptions } from './ViewOptions.tsx';

type Props = { model: ToolbarModel; onAction: (action: ViewAction) => void; locale?: string };

export function WorkbenchTools({ model, onAction, locale }: Props) {
  const copy = viewControlsCopy(locale);
  return (
    <>
      <button
        id="select"
        lang={copy.lang}
        aria-label={copy.select}
        title={copy.selectTitle}
        aria-pressed={model.select}
        onClick={() => onAction('select')}
      >
        ↖
      </button>
      <button
        id="pan"
        lang={copy.lang}
        aria-label={copy.pan}
        title={copy.panTitle}
        aria-pressed={model.pan}
        onClick={() => onAction('pan')}
      >
        ✥
      </button>
      <button
        id="orbit"
        lang={copy.lang}
        aria-pressed={model.orbit}
        aria-label={copy.orbit}
        title={copy.orbitTitle}
        onClick={() => onAction('orbit')}
      >
        3D
      </button>
      <button id="zoom-out" lang={copy.lang} aria-label={copy.zoomOut} onClick={() => onAction('zoom-out')}>
        −
      </button>
      <button
        id="zoom-reset"
        lang={copy.lang}
        aria-label={copy.fitLabel}
        title={copy.fitTitle}
        onClick={() => onAction('zoom-reset')}
      >
        {copy.fit}
      </button>
      <button id="zoom-in" lang={copy.lang} aria-label={copy.zoomIn} onClick={() => onAction('zoom-in')}>
        +
      </button>
      <ViewOptions model={model} onAction={onAction} copy={copy} />
    </>
  );
}
