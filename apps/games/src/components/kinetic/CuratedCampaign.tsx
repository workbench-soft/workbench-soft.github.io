import { useState } from 'preact/hooks';
import { CampaignFilters } from './CampaignFilters.tsx';
import { CampaignCards } from './CampaignCards.tsx';
import { CampaignMap } from './CampaignMap.tsx';
import {
  filteredCampaign,
  initialCampaignFilters,
  recommendedMission,
} from '../../kinetic/campaign-browser-model.ts';
import type { CampaignRecord } from '../../kinetic/campaign-notebook.ts';

type Props = {
  current: number;
  connected: boolean;
  completed: ReadonlySet<number>;
  records: CampaignRecord[];
  onChoose: (id: number) => void;
};
export function CuratedCampaign(props: Props) {
  const [filters, setFilters] = useState(initialCampaignFilters);
  const missions = filteredCampaign(filters, props.completed);
  const recommendation = recommendedMission(props.completed);
  return (
    <>
      <p>
        Build from gravity experiments to complete causal machines. Difficulty
        and time are author estimates.
      </p>
      {recommendation && recommendation.id !== props.current && (
        <p class="campaign-recommendation">
          Recommended: <strong>{recommendation.title}</strong>{' '}
          <button
            type="button"
            disabled={!props.connected}
            onClick={() => props.onChoose(recommendation.id)}
          >
            Start recommended mission
          </button>
        </p>
      )}
      <CampaignMap
        selected={filters.chapter}
        completed={props.completed}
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
      <CampaignCards {...props} missions={missions} />
    </>
  );
}
