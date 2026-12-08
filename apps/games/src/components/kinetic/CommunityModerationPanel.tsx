import { useEffect, useRef } from 'preact/hooks';
import {
  communityModerationClient,
  type CommunityModerationClient,
} from '../../kinetic/community-moderation-client.ts';
import { useCommunityModeration } from './use-community-moderation.ts';
import { CommunityReviewDetail } from './CommunityReviewDetail.tsx';

type Props = { profileId: string; client?: CommunityModerationClient };
export function CommunityModerationPanel({ profileId, client }: Props) {
  const api = useRef(client ?? communityModerationClient()).current;
  const { status, queue, selection, busy, message, refresh, inspect, decide, close } = useCommunityModeration(
    profileId,
    api,
  );
  const summary = useRef<HTMLElement>(null);
  const wasInspecting = useRef(false);
  useEffect(() => {
    if (selection) wasInspecting.current = true;
    else if (wasInspecting.current) {
      wasInspecting.current = false;
      summary.current?.focus();
    }
  }, [selection]);
  if (status === 'loading' || status === 'disabled') return null;
  return (
    <details class="community-browser">
      <summary ref={summary}>Community moderation</summary>
      <p>Review exact mission revisions and safety reports. Only approved missions appear in the public catalog.</p>
      <button type="button" disabled={busy} onClick={refresh}>
        Refresh review queue
      </button>
      <output aria-live="polite">{message}</output>
      {status === 'ready' &&
        (selection ? (
          <CommunityReviewDetail
            key={selection.review.summary.listingId}
            {...selection}
            busy={busy}
            onDecide={decide}
            onClose={close}
          />
        ) : (
          <>
            <p>{queue.length ? queue.length + ' missions awaiting review' : 'No missions awaiting review.'}</p>
            <ul class="community-mission-list">
              {queue.map((item) => (
                <li key={item.summary.listingId} class="community-mission-card">
                  <h4>{item.summary.title}</h4>
                  <p>{item.summary.description}</p>
                  <p>
                    {item.state === 'flagged' ? 'Reported — hidden' : 'Pending'} · {item.reasons.length} reports
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={'Inspect ' + item.summary.title}
                    onClick={() => inspect(item)}
                  >
                    Inspect mission
                  </button>
                </li>
              ))}
            </ul>
          </>
        ))}
    </details>
  );
}
