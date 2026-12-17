import { SpaceBadge } from './SpaceBadge.tsx';
import { spaceModeCopy } from '../../kinetic/space-mode-copy.ts';
import { menuCopy } from '../../kinetic/menu-copy.ts';
import { landingCopy } from '../../kinetic/landing-copy.ts';
import { CAMPAIGN_SERIES } from '../../shared/machine-campaign-series.ts';
import { CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import { expectedLength } from '../../shared/machine-deferred-list.ts';
import { fill } from '../../kinetic/i18n/define.ts';

export type MenuMode = 'campaigns' | 'workshop' | 'workshop3d' | 'lessons' | 'challenges' | 'projects' | 'settings';

type Props = {
  canContinue: boolean;
  busy: boolean;
  onContinue: () => void;
  onSelect: (mode: MenuMode) => void;
};

export function MenuHome({ canContinue, busy, onContinue, onSelect }: Props) {
  const t = menuCopy();
  const landing = landingCopy();
  const space = spaceModeCopy();
  const counts = { missions: expectedLength(CURATED_CAMPAIGN), count: CAMPAIGN_SERIES.length };
  const modes = [
    { id: 'campaigns', icon: '⚑', title: t.campaigns, tip: fill(t.campaignTip, counts), dimension: null },
    { id: 'workshop', icon: '⚙', title: t.workshop, tip: space.planar, dimension: '2D' },
    { id: 'workshop3d', icon: '⚙', title: t.workshop, tip: space.spatial, dimension: '3D' },
    { id: 'lessons', icon: '▤', title: t.lessons, tip: t.lessonTip, dimension: null },
    { id: 'challenges', icon: '◇', title: t.challenges, tip: t.challengeTip, dimension: null },
  ] as const;
  return (
    <>
      <p class="menu-lead">{landing.title}</p>
      {canContinue && (
        <button type="button" class="primary menu-continue" disabled={busy} onClick={onContinue}>
          {landing.continueRoom}
        </button>
      )}
      <div class="menu-modes">
        {modes.map(({ id, icon, title, tip, dimension }) => (
          <button
            key={id}
            type="button"
            class="menu-mode"
            data-menu-mode={id}
            disabled={busy}
            onClick={() => onSelect(id)}
          >
            <span class="menu-mode-icon" aria-hidden="true">
              {icon}
            </span>
            <strong class="dimension-title">
              {title} {dimension && <SpaceBadge dimension={dimension} />}
            </strong>
            <span>{tip}</span>
          </button>
        ))}
      </div>
      <nav class="menu-secondary" aria-label={t.home}>
        {(['projects', 'settings'] as const).map((id) => (
          <button key={id} type="button" data-menu-mode={id} disabled={busy} onClick={() => onSelect(id)}>
            {t[id]}
          </button>
        ))}
      </nav>
    </>
  );
}
