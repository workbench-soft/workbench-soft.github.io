import { useEffect, useRef, useState } from 'preact/hooks';
import { PARTS } from '../../shared/machine.ts';
import { REPORT_REASONS } from '../../shared/machine-community-rules.ts';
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
  return (
    <section class="community-mission-card" aria-label="Inspect mission for moderation">
      <h3 ref={heading} tabIndex={-1}>
        {level.title}
      </h3>
      <p>{level.description}</p>
      <p>Revision: {review.summary.revisionId}</p>
      {challenge.sourceRevisionId && <p>Remix of revision: {challenge.sourceRevisionId}</p>}
      <p>{review.state === 'flagged' ? 'Hidden after reporting' : 'Pending initial review'}</p>
      <h4>Reported concerns ({review.reasons.length})</h4>
      {review.reasons.length ? (
        <ul>
          {Object.entries(REPORT_REASONS).map(([reason, label]) => {
            const count = review.reasons.filter((entry) => entry === reason).length;
            return count ? (
              <li key={reason}>
                {label} ({count})
              </li>
            ) : null;
          })}
        </ul>
      ) : (
        <p>No reports.</p>
      )}
      <h4>Starting scene and objective</h4>
      <p>
        Deliver to ({goal.x}, {goal.y}) within {maxTicks / 60}s. Part budget: {level.budget}.
      </p>
      <CustomPlayerPreview challenge={challenge} placed={[]} />
      <CustomPlayerStartingParts parts={level.parts} />
      <h4>Available stock</h4>
      <ul>
        {Object.entries(PARTS).map(([kind, spec]) => {
          const count = level.inventory[kind as keyof typeof PARTS];
          return count ? (
            <li key={kind}>
              {spec.name}: {count}
            </li>
          ) : null;
        })}
      </ul>
      <fieldset disabled={busy}>
        <legend>Review this exact revision</legend>
        <label>
          <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.currentTarget.checked)} />
          I reviewed the public text, mission and reported concerns.
        </label>
        <div class="campaign-actions">
          <button type="button" disabled={!confirmed} onClick={() => onDecide('approved')}>
            Approve for community
          </button>
          <button type="button" disabled={!confirmed} onClick={() => onDecide('rejected')}>
            Reject mission
          </button>
          <button type="button" onClick={onClose}>
            Back to review queue
          </button>
        </div>
      </fieldset>
    </section>
  );
}
