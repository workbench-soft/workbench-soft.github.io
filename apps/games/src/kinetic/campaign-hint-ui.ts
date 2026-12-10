import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { campaignHintLadder, type CampaignHintState } from './campaign-hint-ladder.ts';
import { fetchCampaignHint } from './campaign-hint-client.ts';
import { kineticLanguage } from './copy-locale.ts';
import { recordCampaignHint } from './campaign-notebook.ts';

export function useCampaignHints(level: number, hints?: readonly [string, string]) {
  const currentLevel = useRef(level);
  currentLevel.current = level;
  const [stored, setStored] = useState<CampaignHintState & { level: number }>({ level, hints: [], loading: false });
  const ladder = useMemo(
    () =>
      hints
        ? campaignHintLadder(hints, {
            fetchFinal: (signal) => fetchCampaignHint(level, signal, location, fetch, kineticLanguage()),
            record: (stage) => recordCampaignHint(level, stage),
            change: (state) => {
              if (currentLevel.current === level) setStored({ ...state, level });
            },
          })
        : undefined,
    [level, hints],
  );
  useLayoutEffect(() => () => ladder?.dispose(), [ladder]);
  const state: CampaignHintState = stored.level === level ? stored : { hints: [], loading: false };
  return { ...state, reveal: () => void ladder?.reveal() };
}
