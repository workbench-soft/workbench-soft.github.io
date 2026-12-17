import { SpaceBadge } from './SpaceBadge.tsx';
import { srOnly } from './sr-only.ts';
import { chapterSummaries, lastCampaignMission } from '../../kinetic/campaign-map-model.ts';
import type { CampaignRecord } from '../../kinetic/campaign-notebook-record.ts';
import type { RecentProject } from '../../kinetic/recent-project-record.ts';
import { chapterCopy } from '../../kinetic/chapter-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { difficultyRange, mapCopy } from '../../kinetic/map-copy.ts';
import { ChapterArt } from './ChapterArt.tsx';

type Props = {
  selected: string;
  completed: ReadonlySet<number>;
  records: readonly CampaignRecord[];
  skips: readonly number[];
  projects: readonly RecentProject[];
  current: number;
  connected: boolean;
  onSelect: (chapter: string) => void;
  onChoose: (id: number) => void;
};

export function CampaignMap(props: Props) {
  const t = mapCopy();
  const chapters = chapterSummaries(props);
  const sum = (key: 'done' | 'total' | 'stars' | 'maxStars') => chapters.reduce((total, row) => total + row[key], 0);
  const last = lastCampaignMission(props.projects);
  return (
    <nav class="campaign-map" aria-label={t.map}>
      <div class="campaign-map-progress">
        <span>{t.progress}</span>
        <strong>{fill(t.solved, { done: sum('done'), total: sum('total') })}</strong>
        <span>{fill(t.stars, { stars: sum('stars'), max: sum('maxStars') })}</span>
        <progress aria-label={t.progress} max={sum('total')} value={sum('done')} />
      </div>
      <p class="campaign-map-policy">{t.policy}</p>
      {last && (
        <button
          type="button"
          class="campaign-continue"
          data-campaign-continue={last.id}
          disabled={!props.connected || props.current === last.id}
          onClick={() => props.onChoose(last.id)}
        >
          <strong>{t.continue}</strong> <small>{fill(t.continueTip, { title: last.title })}</small>
        </button>
      )}
      <div class="campaign-map-nodes">
        <button type="button" aria-pressed={!props.selected} onClick={() => props.onSelect('')}>
          {t.all}
        </button>
        {chapters.map((row) => {
          const number = String(row.id).padStart(2, '0');
          const { title } = chapterCopy(row.id);
          const status = t.status[row.status];
          const values = {
            number,
            title,
            status,
            done: row.done,
            total: row.total,
            stars: row.stars,
            max: row.maxStars,
          };
          return (
            <button
              type="button"
              key={row.id}
              class="campaign-chapter-node"
              data-chapter-status={row.status}
              aria-pressed={props.selected === String(row.id)}
              onClick={() => props.onSelect(String(row.id))}
            >
              <span class="campaign-chapter-label" style={srOnly}>
                {fill(t.chapter, values)} · {row.dimension}
              </span>
              <ChapterArt id={row.id} />
              <span class="campaign-map-number" aria-hidden="true">
                {number}
              </span>
              <strong aria-hidden="true">
                {title} <SpaceBadge dimension={row.dimension} />
              </strong>
              <small aria-hidden="true">
                {difficultyRange(t, row.easiest, row.hardest)} · {fill(t.minutes, { minutes: row.minutes })}
              </small>
              <small class="campaign-chapter-status" aria-hidden="true">
                {status}
              </small>
              <small aria-hidden="true">
                {fill(t.solved, values)} · {fill(t.stars, values)}
                {row.skipped ? ' · ' + fill(t.skipped, { count: row.skipped }) : ''}
              </small>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
