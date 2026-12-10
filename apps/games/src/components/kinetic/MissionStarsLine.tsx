import type { CampaignRecord } from '../../kinetic/campaign-notebook-record.ts';
import { missionStars, starText } from '../../kinetic/campaign-stars.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { resultCopy } from '../../kinetic/result-copy.ts';

type Props = { solved: boolean; skipped?: boolean; par: number; record?: CampaignRecord };

/** Stars earned on one mission, with the rule behind each star. */
export function MissionStarsLine({ solved, skipped, par, record }: Props) {
  const t = resultCopy();
  const stars = missionStars(solved, par, record);
  const rules = [
    [stars.solved, t.starSolved],
    [stars.hints, t.starHints],
    [stars.efficient, fill(t.starParts, { par })],
  ] as const;
  return (
    <div class="mission-stars" data-mission-stars={stars.count}>
      <span class="mission-stars-icons" aria-hidden="true">
        {starText(stars.count)}
      </span>
      <span style={hidden}>{fill(t.stars, { count: stars.count })}</span>
      {skipped && !solved && <span class="mission-skipped">{t.skipped}</span>}
      <ul class="mission-star-rules">
        {rules.map(([earned, label]) => (
          <li key={label} data-earned={earned}>
            <span aria-hidden="true">{earned ? '★' : '☆'}</span> {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Read by screen readers in place of the star glyphs. */
const hidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
} as const;
