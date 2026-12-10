import { useEffect, useRef, useState } from 'preact/hooks';
import { loadCampaignRecords, type CampaignRecord } from '../../kinetic/campaign-notebook.ts';

/** True when the later record beats the earlier one: a first solve or fewer parts. */
export function improved(before: CampaignRecord | undefined, after: CampaignRecord | undefined): boolean {
  if (!after?.completed || after.bestParts === undefined) return false;
  if (!before?.completed || before.bestParts === undefined) return true;
  return after.bestParts < before.bestParts;
}

/** The device record of one curated mission, and whether it improved while this view was open. */
export function useMissionRecord(level: number, enabled: boolean) {
  const [record, setRecord] = useState<CampaignRecord>();
  const [best, setBest] = useState(false);
  const first = useRef<{ value?: CampaignRecord } | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    first.current = null;
    setBest(false);
    const refresh = () =>
      void loadCampaignRecords(level)
        .then((records) => {
          if (!active) return;
          const value = records.find((entry) => entry.level === level);
          if (!first.current) first.current = { value };
          else if (improved(first.current.value, value)) setBest(true);
          setRecord(value);
        })
        .catch(() => undefined);
    refresh();
    window.addEventListener('kinetic-campaign-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('kinetic-campaign-updated', refresh);
    };
  }, [level, enabled]);
  return { record, best };
}
