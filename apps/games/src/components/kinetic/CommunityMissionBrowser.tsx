import { useEffect, useRef, useState } from 'preact/hooks';
import { communityClient, type CommunityClient } from '../../kinetic/community-client.ts';
import { communityCategories, DEFAULT_COMMUNITY_FILTERS, filterCommunity } from '../../kinetic/community-filters.ts';
import { useCommunityMissions } from './use-community-missions.ts';
import { CommunityMissionFilters } from './CommunityMissionFilters.tsx';
import { CommunityMissionCards } from './CommunityMissionCards.tsx';
import { CustomSharedEditor } from './CustomSharedEditor.tsx';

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
  return (
    <details class="community-browser">
      <summary ref={summary}>Community missions</summary>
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
          <p>Play reviewed, verified missions. Your construction and checkpoints stay on this device.</p>
          <button type="button" disabled={busy} onClick={refresh}>
            Refresh community missions
          </button>
          <output aria-live="polite">{message}</output>
          {state === 'ready' && (
            <>
              <CommunityMissionFilters
                filters={filters}
                categories={communityCategories(listings)}
                onChange={setFilters}
              />
              <p aria-live="polite">
                {shown.length} of {listings.length} missions
              </p>
              {!shown.length && (
                <p>{listings.length ? 'No missions match these filters.' : 'No approved community missions yet.'}</p>
              )}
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
