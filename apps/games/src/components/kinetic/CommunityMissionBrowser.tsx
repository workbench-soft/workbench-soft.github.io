import { useEffect, useRef, useState } from 'preact/hooks';
import { communityClient, type CommunityClient } from '../../kinetic/community-client.ts';
import { communityCategories, DEFAULT_COMMUNITY_FILTERS, filterCommunity } from '../../kinetic/community-filters.ts';
import { useCommunityMissions } from './use-community-missions.ts';
import { CommunityMissionFilters } from './CommunityMissionFilters.tsx';
import { CommunityMissionCards } from './CommunityMissionCards.tsx';
import { CustomSharedEditor } from './CustomSharedEditor.tsx';
import { communityBrowserCopy } from '../../kinetic/community-browser-copy.ts';
import { countText } from '../../kinetic/i18n/count-text.ts';

type Props = { profileId?: string; client?: CommunityClient };
export function CommunityMissionBrowser({ profileId, client }: Props) {
  const api = useRef(client ?? communityClient()).current;
  const { state, listings, session, busy, message, refresh, open, report, close } = useCommunityMissions(
    api,
    profileId,
  );
  const [filters, setFilters] = useState(DEFAULT_COMMUNITY_FILTERS);
  const summary = useRef<HTMLElement>(null);
  const restore = useRef(false);
  useEffect(() => {
    if (!session && restore.current) {
      restore.current = false;
      summary.current?.focus();
    }
  }, [session]);
  if (state === 'disabled' || state === 'loading') return null;
  const shown = filterCommunity(listings, filters);
  const t = communityBrowserCopy();
  return (
    <details class="community-browser">
      <summary ref={summary}>{t.title}</summary>
      {session ? (
        <CustomSharedEditor
          challenge={session.challenge}
          revisionId={session.revisionId}
          intro={null}
          onClose={() => {
            restore.current = true;
            close();
          }}
        />
      ) : (
        <>
          <p>{t.intro}</p>
          <button type="button" disabled={busy} onClick={refresh}>
            {t.refresh}
          </button>
          <output aria-live="polite">{message}</output>
          {state === 'ready' && (
            <>
              <CommunityMissionFilters
                filters={filters}
                categories={communityCategories(listings)}
                onChange={setFilters}
              />
              <p aria-live="polite">{countText(t.lang, t.shown, listings.length, { shown: shown.length })}</p>
              {!shown.length && <p>{listings.length ? t.noMatch : t.empty}</p>}
              <CommunityMissionCards
                listings={shown}
                busy={busy}
                signedIn={!!profileId}
                onOpen={open}
                onReport={report}
              />
            </>
          )}
        </>
      )}
    </details>
  );
}
