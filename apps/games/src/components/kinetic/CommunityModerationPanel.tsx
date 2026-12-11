import { useEffect, useRef } from 'preact/hooks';
import {
  communityModerationClient,
  type CommunityModerationClient,
} from '../../kinetic/community-moderation-client.ts';
import { useCommunityModeration } from './use-community-moderation.ts';
import { CommunityReviewDetail } from './CommunityReviewDetail.tsx';
import { communityModerationCopy } from '../../kinetic/community-moderation-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from '../../kinetic/i18n/count-text.ts';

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
  const t = communityModerationCopy();
  return (
    <details class="community-browser">
      <summary ref={summary}>{t.title}</summary>
      <p>{t.intro}</p>
      <button type="button" disabled={busy} onClick={refresh}>
        {t.refresh}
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
            <p>{queue.length ? countText(t.lang, t.awaiting, queue.length) : t.none}</p>
            <ul class="community-mission-list">
              {queue.map((item) => (
                <li key={item.summary.listingId} class="community-mission-card">
                  <h4>{item.summary.title}</h4>
                  <p>{item.summary.description}</p>
                  <p>
                    {item.state === 'flagged' ? t.flagged : t.pending} ·{' '}
                    {countText(t.lang, t.reports, item.reasons.length)}
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={fill(t.inspectLabel, { title: item.summary.title })}
                    onClick={() => inspect(item)}
                  >
                    {t.inspect}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ))}
    </details>
  );
}
