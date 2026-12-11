import { useState } from 'preact/hooks';
import { CampaignCards } from './CampaignCards.tsx';
import { CampaignFilters } from './CampaignFilters.tsx';
import { CampaignProgressScope } from './CampaignProgressScope.tsx';
import type { RoomCampaignHistory } from '../../kinetic/room-campaign-history.ts';
import { CampaignMap } from './CampaignMap.tsx';
import { filteredCampaign, initialCampaignFilters } from '../../kinetic/campaign-browser-model.ts';
import { recommendedPathMission } from '../../kinetic/campaign-map-model.ts';
import type { RecentProject } from '../../kinetic/recent-project-record.ts';
import { useCampaignSkips } from './use-campaign-skips.ts';
import { campaignMissionText } from '../../kinetic/mission-campaign-text.ts';
import type { GuestProfile } from '../../kinetic/guest-profile-client.ts';
import type { CampaignRecord } from '../../kinetic/campaign-notebook.ts';

type Props = {
  current: number;
  connected: boolean;
  completed: ReadonlySet<number>;
  records: CampaignRecord[];
  projects: RecentProject[];
  roomHistory?: RoomCampaignHistory;
  roomConnected?: boolean;
  profile?: GuestProfile;
  onChoose: (id: number) => void;
};
export function CuratedCampaign(props: Props) {
  const [filters, setFilters] = useState(initialCampaignFilters);
  const [preferShared, setShared] = useState(false);
  const [preferProfile, setProfile] = useState(false);
  const shared = preferShared && !!props.roomHistory;
  const personal = preferProfile && !!props.profile;
  const completed = personal
    ? new Set(props.profile!.credits.completed)
    : shared
      ? new Set(props.roomHistory!.completed)
      : props.completed;
  const missions = filteredCampaign(filters, completed);
  const skips = useCampaignSkips();
  const recommendation = recommendedPathMission(completed, skips);
  const records = shared || personal ? [] : props.records;
  return (
    <>
      <p>Build from gravity experiments to complete causal machines. Difficulty and time are author estimates.</p>
      <CampaignProgressScope
        shared={shared}
        history={props.roomHistory}
        connected={props.roomConnected ?? false}
        profile={props.profile}
        profileSelected={personal}
        onProfile={() => {
          setShared(false);
          setProfile(true);
        }}
        onChange={(value) => {
          setShared(value);
          setProfile(false);
        }}
      />
      {recommendation && recommendation.id !== props.current && (
        <p class="campaign-recommendation">
          Recommended: <strong>{campaignMissionText(recommendation).title}</strong>{' '}
          <button type="button" disabled={!props.connected} onClick={() => props.onChoose(recommendation.id)}>
            Start recommended mission
          </button>
        </p>
      )}
      <CampaignMap
        {...props}
        selected={filters.chapter}
        completed={completed}
        records={records}
        skips={skips}
        onSelect={(chapter) => setFilters({ ...filters, chapter })}
      />
      <CampaignFilters value={filters} onChange={setFilters} />
      <output aria-live="polite">{missions.length} missions shown</output>
      {!missions.length && (
        <p>
          No missions match.{' '}
          <button type="button" onClick={() => setFilters(initialCampaignFilters())}>
            Clear campaign filters
          </button>
        </p>
      )}
      <CampaignCards {...props} completed={completed} records={records} skips={skips} missions={missions} />
    </>
  );
}
