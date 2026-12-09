import type { viewControlsCopy } from '../../kinetic/view-controls-copy.ts';
import { offscreenCopy } from '../../kinetic/offscreen-copy.ts';

type Props = { copy: ReturnType<typeof viewControlsCopy>; outside: number; locale?: string; onFit: () => void };

// Fit all also reports how many parts and goals lie outside the visible canvas.
// The name comes from hidden content: an aria-label would not contain the visible badge count.
export function FitButton({ copy, outside, locale, onFit }: Props) {
  const hidden = outside > 0 ? offscreenCopy(locale) : undefined;
  return (
    <button
      id="zoom-reset"
      lang={copy.lang}
      title={hidden ? `${copy.fitTitle}. ${hidden.outside(outside)}` : copy.fitTitle}
      onClick={onFit}
    >
      <span class="control-label" aria-hidden="true">
        {copy.fit}
      </span>
      <span class="control-name">{hidden ? `${copy.fitLabel}. ${hidden.outside(outside)}` : copy.fitLabel}</span>
      {hidden && (
        <span class="offscreen-badge" aria-hidden="true">
          {outside}
        </span>
      )}
    </button>
  );
}
