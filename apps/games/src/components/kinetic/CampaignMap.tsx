import { campaignChapterProgress } from '../../kinetic/campaign-browser-model.ts';

type Props = {
  selected: string;
  completed: ReadonlySet<number>;
  onSelect: (chapter: string) => void;
};

export function CampaignMap({ selected, completed, onSelect }: Props) {
  const chapters = campaignChapterProgress(completed);
  const done = chapters.reduce((sum, chapter) => sum + chapter.done, 0);
  const total = chapters.reduce((sum, chapter) => sum + chapter.total, 0);
  return (
    <nav class="campaign-map" aria-label="Campaign map">
      <div class="campaign-map-progress">
        <span>Campaign progress</span>
        <strong>
          {done} / {total}
        </strong>
        <progress aria-label="Campaign completion" max={total} value={done} />
      </div>
      <div class="campaign-map-nodes">
        <button type="button" aria-pressed={!selected} onClick={() => onSelect('')}>
          All chapters
        </button>
        {chapters.map((chapter) => {
          const number = String(chapter.id).padStart(2, '0');
          const progress = `${chapter.done}/${chapter.total}`;
          return (
            <button
              type="button"
              key={chapter.id}
              aria-pressed={selected === String(chapter.id)}
              aria-label={`${number} ${chapter.title} ${progress} completed`}
              onClick={() => onSelect(String(chapter.id))}
            >
              <span class="campaign-map-number">{number}</span>{' '}
              <span>{chapter.title}</span>{' '}
              <small>{progress}</small>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
