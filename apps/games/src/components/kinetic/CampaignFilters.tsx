import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import type { CampaignFilters as Filters } from '../../kinetic/campaign-browser-model.ts';

type Props = { value: Filters; onChange: (next: Filters) => void };
const concepts = [...new Set(CURATED_CAMPAIGN.flatMap((mission) => mission.concepts))].toSorted();
const difficulties = ['Foundation', 'Apprentice', 'Engineer', 'Inventor', 'Master'];

export function CampaignFilters({ value, onChange }: Props) {
  const update = (key: keyof Filters, next: string) => onChange({ ...value, [key]: next });
  return (
    <div class="campaign-filters">
      <label>
        Search campaign
        <input type="search" value={value.query} onInput={(e) => update('query', e.currentTarget.value)} />
      </label>
      <label>
        Chapter
        <select value={value.chapter} onChange={(e) => update('chapter', e.currentTarget.value)}>
          <option value="">All chapters</option>
          {CAMPAIGN_CHAPTERS.map((chapter) => (
            <option key={chapter.id} value={String(chapter.id)}>
              {chapter.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Completion
        <select value={value.status} onChange={(e) => update('status', e.currentTarget.value)}>
          <option value="all">All missions</option>
          <option value="unsolved">Unsolved</option>
          <option value="solved">Solved</option>
        </select>
      </label>
      <label>
        Difficulty
        <select value={value.difficulty} onChange={(e) => update('difficulty', e.currentTarget.value)}>
          <option value="">Any difficulty</option>
          {difficulties.map((difficulty) => (
            <option key={difficulty}>{difficulty}</option>
          ))}
        </select>
      </label>
      <label>
        Mechanism concept
        <select value={value.concept} onChange={(e) => update('concept', e.currentTarget.value)}>
          <option value="">All concepts</option>
          {concepts.map((concept) => (
            <option key={concept}>{concept}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
