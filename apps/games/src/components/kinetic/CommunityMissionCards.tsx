import { PARTS } from '../../shared/machine.ts';
import { communityBrowserCopy } from '../../kinetic/community-browser-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from '../../kinetic/i18n/count-text.ts';
import type { CommunitySummary } from '../../shared/machine-community-summary.ts';
import type { ReportReason } from '../../shared/machine-community-rules.ts';
import { CommunityMissionReport } from './CommunityMissionReport.tsx';

type Props = {
  listings: CommunitySummary[];
  signedIn: boolean;
  busy: boolean;
  onOpen: (item: CommunitySummary) => void;
  onReport: (item: CommunitySummary, reason: ReportReason) => void;
};
export function CommunityMissionCards({ listings, signedIn, busy, onOpen, onReport }: Props) {
  const t = communityBrowserCopy();
  return (
    <ul class="community-mission-list">
      {listings.map((item) => (
        <li key={item.listingId} class="community-mission-card">
          <h4>{item.title}</h4>
          <p>{item.description}</p>
          <p class="community-mission-meta">
            {countText(t.lang, t.meta, item.budget, { seconds: item.maxTicks / 60 })}
          </p>
          <p class="community-mission-meta">
            {[...new Set(item.kinds.map((kind) => PARTS[kind].category))].join(' · ')}
          </p>
          <button
            type="button"
            disabled={busy}
            aria-label={fill(t.playLabel, { title: item.title })}
            onClick={() => onOpen(item)}
          >
            {t.play}
          </button>
          <CommunityMissionReport signedIn={signedIn} busy={busy} onReport={(reason) => onReport(item, reason)} />
        </li>
      ))}
    </ul>
  );
}
