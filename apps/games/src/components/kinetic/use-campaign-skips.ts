import { useEffect, useState } from 'preact/hooks';
import { readSkips } from '../../kinetic/campaign-skips.ts';

/** Skipped curated missions on this device, refreshed when campaign progress changes. */
export function useCampaignSkips() {
  const [skips, setSkips] = useState(readSkips);
  useEffect(() => {
    const refresh = () => setSkips(readSkips());
    window.addEventListener('kinetic-campaign-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('kinetic-campaign-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return skips;
}
