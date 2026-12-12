import { menuCopy } from '../../kinetic/menu-copy.ts';
import { landingCopy } from '../../kinetic/landing-copy.ts';
import { starterCopy } from '../../kinetic/starter-copy.ts';
import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import { fill } from '../../kinetic/i18n/define.ts';

export type MenuMode = 'campaigns' | 'workshop' | 'lessons' | 'challenges' | 'projects' | 'settings';

type Props = {
  canContinue: boolean;
  busy: boolean;
  onContinue: () => void;
  onSelect: (mode: MenuMode) => void;
};

export function MenuHome({ canContinue, busy, onContinue, onSelect }: Props) {
  const t = menuCopy();
  const landing = landingCopy();
  const starter = starterCopy();
  const counts = { missions: CURATED_CAMPAIGN.length, chapters: CAMPAIGN_CHAPTERS.length };
  const modes = [
    { id: 'campaigns', icon: '⚑', tip: fill(landing.campaignTip, counts) },
    { id: 'workshop', icon: '⚙', tip: landing.sandboxTip },
    { id: 'lessons', icon: '▤', tip: starter.learnTip },
    { id: 'challenges', icon: '◇', tip: starter.question },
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
        {modes.map(({ id, icon, tip }) => (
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
            <strong>{t[id]}</strong>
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
