import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { CampaignSeriesId } from '../../shared/machine-campaign-series.ts';

export function useCampaignSelection() {
  const [selected, setSelected] = useState<CampaignSeriesId>();
  const previousSelection = useRef(selected);
  useLayoutEffect(() => {
    const previous = previousSelection.current;
    if (previous === selected) return;
    previousSelection.current = selected;
    const target = selected ? '#campaign-back-to-list' : `button[data-campaign-series="${previous}"]`;
    document.querySelector<HTMLButtonElement>(target)?.focus();
  }, [selected]);
  return [selected, setSelected] as const;
}
