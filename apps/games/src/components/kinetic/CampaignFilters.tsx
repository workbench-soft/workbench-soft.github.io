import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import { chapterCopy } from '../../kinetic/chapter-copy.ts';
import type { CampaignFilters as Filters } from '../../kinetic/campaign-browser-model.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';
import { difficultyName, mapCopy } from '../../kinetic/map-copy.ts';
import type { MissionDifficulty } from '../../shared/machine-curated-types.ts';
import { fromList } from '../../shared/machine-deferred-list.ts';

type Props = { value: Filters; onChange: (next: Filters) => void };
const concepts = fromList(CURATED_CAMPAIGN, () =>
  [...new Set(CURATED_CAMPAIGN.flatMap((mission) => mission.concepts))].toSorted(),
);
const difficulties: MissionDifficulty[] = ['Foundation', 'Apprentice', 'Engineer', 'Inventor', 'Master'];

export function CampaignFilters({ value, onChange }: Props) {
  const update = (key: keyof Filters, next: string) => onChange({ ...value, [key]: next });
  const [t, map] = [campaignBrowserCopy(), mapCopy()];
  return (
    <div class="campaign-filters">
      <label>
        {t.search}
        <input type="search" value={value.query} onInput={(e) => update('query', e.currentTarget.value)} />
      </label>
      <label>
        <span id="campaign-chapter-filter-label">{t.chapter}</span>
        <select
          aria-labelledby="campaign-chapter-filter-label"
          value={value.chapter}
          onChange={(e) => update('chapter', e.currentTarget.value)}
        >
          <option value="">{map.all}</option>
          {CAMPAIGN_CHAPTERS.map((chapter) => (
            <option key={chapter.id} value={String(chapter.id)}>
              {chapterCopy(chapter.id).title}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span id="campaign-completion-filter-label">{t.completion}</span>
        <select
          aria-labelledby="campaign-completion-filter-label"
          value={value.status}
          onChange={(e) => update('status', e.currentTarget.value)}
        >
          <option value="all">{t.allMissions}</option>
          <option value="unsolved">{t.unsolved}</option>
          <option value="solved">{t.solved}</option>
        </select>
      </label>
      <label>
        <span id="campaign-difficulty-filter-label">{t.difficulty}</span>
        <select
          aria-labelledby="campaign-difficulty-filter-label"
          value={value.difficulty}
          onChange={(e) => update('difficulty', e.currentTarget.value)}
        >
          <option value="">{t.anyDifficulty}</option>
          {difficulties.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {difficultyName(map, difficulty)}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span id="campaign-concept-filter-label">{t.concept}</span>
        <select
          aria-labelledby="campaign-concept-filter-label"
          value={value.concept}
          onChange={(e) => update('concept', e.currentTarget.value)}
        >
          <option value="">{t.allConcepts}</option>
          {concepts().map((concept) => (
            <option key={concept}>{concept}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
