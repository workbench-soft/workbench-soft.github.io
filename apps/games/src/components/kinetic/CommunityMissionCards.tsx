import { PARTS } from '../../shared/machine.ts';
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
  return (
    <ul class="community-mission-list">
      {listings.map((item) => (
        <li key={item.listingId} class="community-mission-card">
          <h4>{item.title}</h4>
          <p>{item.description}</p>
          <p class="community-mission-meta">
            {item.budget} parts · {item.maxTicks / 60}s time limit
          </p>
          <p class="community-mission-meta">
            {[...new Set(item.kinds.map((kind) => PARTS[kind].category))].join(' · ')}
          </p>
          <button type="button" disabled={busy} aria-label={'Play mission: ' + item.title} onClick={() => onOpen(item)}>
            Play mission
          </button>
          <CommunityMissionReport signedIn={signedIn} busy={busy} onReport={(reason) => onReport(item, reason)} />
        </li>
      ))}
    </ul>
  );
}
