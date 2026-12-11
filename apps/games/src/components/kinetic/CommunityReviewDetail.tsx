import { useEffect, useRef, useState } from 'preact/hooks';
import { PARTS, type Kind } from '../../shared/machine.ts';
import { REPORT_REASONS } from '../../shared/machine-community-rules.ts';
import { communityBrowserCopy } from '../../kinetic/community-browser-copy.ts';
import { communityModerationCopy } from '../../kinetic/community-moderation-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { partName } from '../../kinetic/part-name.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { ReviewItem } from '../../kinetic/community-moderation-schema.ts';
import type { ModerationDecision } from '../../kinetic/community-moderation-client.ts';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { CustomPlayerStartingParts } from './CustomPlayerStartingParts.tsx';

type Props = {
  review: ReviewItem;
  challenge: PlayerChallenge;
  busy: boolean;
  onDecide: (decision: ModerationDecision) => void;
  onClose: () => void;
};

export function CommunityReviewDetail({ review, challenge, busy, onDecide, onClose }: Props) {
  const [confirmed, setConfirmed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const { level, maxTicks } = challenge;
  const goal = level.goals[0];
  const t = communityModerationCopy().detail;
  const { reasons } = communityBrowserCopy();
  return (
    <section class="community-mission-card" aria-label={t.label}>
      <h3 ref={heading} tabIndex={-1}>
        {level.title}
      </h3>
      <p>{level.description}</p>
      <p>{fill(t.revision, { id: review.summary.revisionId })}</p>
      {challenge.sourceRevisionId && <p>{fill(t.remix, { id: challenge.sourceRevisionId })}</p>}
      <p>{review.state === 'flagged' ? t.flagged : t.pending}</p>
      <h4>{fill(t.concerns, { n: review.reasons.length })}</h4>
      {review.reasons.length ? (
        <ul>
          {REPORT_REASONS.map((reason) => {
            const count = review.reasons.filter((entry) => entry === reason).length;
            return count ? (
              <li key={reason}>
                {reasons[reason]} ({count})
              </li>
            ) : null;
          })}
        </ul>
      ) : (
        <p>{t.noReports}</p>
      )}
      <h4>{t.scene}</h4>
      <p>{fill(t.objective, { x: goal.x, y: goal.y, seconds: maxTicks / 60, budget: level.budget })}</p>
      <CustomPlayerPreview challenge={challenge} placed={[]} />
      <CustomPlayerStartingParts parts={level.parts} />
      <h4>{t.stock}</h4>
      <ul>
        {Object.keys(PARTS).map((kind) => {
          const count = level.inventory[kind as Kind];
          return count ? (
            <li key={kind}>
              {partName(kind as Kind)}: {count}
            </li>
          ) : null;
        })}
      </ul>
      <fieldset disabled={busy}>
        <legend>{t.legend}</legend>
        <label>
          <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.currentTarget.checked)} />
          {t.confirm}
        </label>
        <div class="campaign-actions">
          <button type="button" disabled={!confirmed} onClick={() => onDecide('approved')}>
            {t.approve}
          </button>
          <button type="button" disabled={!confirmed} onClick={() => onDecide('rejected')}>
            {t.reject}
          </button>
          <button type="button" onClick={onClose}>
            {t.back}
          </button>
        </div>
      </fieldset>
    </section>
  );
}
