import type { viewControlsCopy } from '../../kinetic/view-controls-copy.ts';
import { offscreenCopy } from '../../kinetic/offscreen-copy.ts';

type Props = { copy: ReturnType<typeof viewControlsCopy>; outside: number; locale?: string; onFit: () => void };

// Fit all also reports how many parts and goals lie outside the visible canvas.
export function FitButton({ copy, outside, locale, onFit }: Props) {
  const hidden = outside > 0 ? offscreenCopy(locale) : undefined;
  return (
    <button
      id="zoom-reset"
      lang={copy.lang}
      aria-label={hidden ? `${copy.fitLabel}. ${hidden.outside(outside)}` : copy.fitLabel}
      title={hidden ? `${copy.fitTitle}. ${hidden.outside(outside)}` : copy.fitTitle}
      onClick={onFit}
    >
      {copy.fit}
      {hidden && (
        <span class="offscreen-badge" aria-hidden="true">
          {outside}
        </span>
      )}
    </button>
  );
}
