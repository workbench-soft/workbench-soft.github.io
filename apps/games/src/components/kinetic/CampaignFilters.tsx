import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import { chapterCopy } from '../../kinetic/chapter-copy.ts';
import { difficultyText } from '../../kinetic/mission-text.ts';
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
        <span id="campaign-chapter-filter-label">Chapter</span>
        <select
          aria-labelledby="campaign-chapter-filter-label"
          value={value.chapter}
          onChange={(e) => update('chapter', e.currentTarget.value)}
        >
          <option value="">All chapters</option>
          {CAMPAIGN_CHAPTERS.map((chapter) => (
            <option key={chapter.id} value={String(chapter.id)}>
              {chapterCopy(chapter.id).title}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span id="campaign-completion-filter-label">Completion</span>
        <select
          aria-labelledby="campaign-completion-filter-label"
          value={value.status}
          onChange={(e) => update('status', e.currentTarget.value)}
        >
          <option value="all">All missions</option>
          <option value="unsolved">Unsolved</option>
          <option value="solved">Solved</option>
        </select>
      </label>
      <label>
        <span id="campaign-difficulty-filter-label">Difficulty</span>
        <select
          aria-labelledby="campaign-difficulty-filter-label"
          value={value.difficulty}
          onChange={(e) => update('difficulty', e.currentTarget.value)}
        >
          <option value="">Any difficulty</option>
          {difficulties.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {difficultyText(difficulty)}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span id="campaign-concept-filter-label">Mechanism concept</span>
        <select
          aria-labelledby="campaign-concept-filter-label"
          value={value.concept}
          onChange={(e) => update('concept', e.currentTarget.value)}
        >
          <option value="">All concepts</option>
          {concepts.map((concept) => (
            <option key={concept}>{concept}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
