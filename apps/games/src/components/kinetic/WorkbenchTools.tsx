import type { ToolbarModel, ViewAction } from '../../kinetic/toolbar-model.ts';
import { viewControlsCopy } from '../../kinetic/view-controls-copy.ts';
import { OrbitControl, type Compass } from './OrbitControl.tsx';
import { ViewOptions } from './ViewOptions.tsx';
import { FitButton } from './FitButton.tsx';

type Props = {
  model: ToolbarModel;
  onAction: (action: ViewAction) => void;
  onOrbitPress?: (event: PointerEvent) => void;
  locale?: string;
  onCompass?: (value: Compass | undefined) => void;
};

export function WorkbenchTools({ model, onAction, onOrbitPress, locale, onCompass }: Props) {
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
      <OrbitControl
        active={model.orbit}
        copy={copy}
        onToggle={() => onAction('orbit')}
        onCompass={onCompass}
        onPress={onOrbitPress}
      />
      <button id="zoom-out" lang={copy.lang} aria-label={copy.zoomOut} onClick={() => onAction('zoom-out')}>
        −
      </button>
      <FitButton copy={copy} outside={model.outside} locale={locale} onFit={() => onAction('zoom-reset')} />
      <button id="zoom-in" lang={copy.lang} aria-label={copy.zoomIn} onClick={() => onAction('zoom-in')}>
        +
      </button>
      <ViewOptions model={model} onAction={onAction} copy={copy} />
    </>
  );
}
