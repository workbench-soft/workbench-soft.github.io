import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import { expectedLength } from '../../shared/machine-deferred-list.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { landingCopy } from '../../kinetic/landing-copy.ts';
import type { LandingContinue } from '../../kinetic/landing-continue.ts';
import { LandingPreview } from './LandingPreview.tsx';

type Props = {
  locale?: string;
  busy: boolean;
  /** Leaving this workshop is not safe yet, so actions that open another one wait. */
  locked: boolean;
  next: LandingContinue;
  onContinue: () => void;
  onCampaign: () => void;
  onSandbox: () => void;
  onTogether: () => void;
};

function continueLabel(t: ReturnType<typeof landingCopy>, next: NonNullable<LandingContinue>) {
  if (next.kind === 'here') return t.continueHere;
  if (next.kind === 'room' && next.title) return fill(t.continueMission, { title: next.title });
  return t.continueRoom;
}

/** The start screen: what Kinetic is, a runnable preview, and the four ways in. */
export function KineticLanding(props: Props) {
  const { locale, busy, locked, next, onContinue, onCampaign, onSandbox, onTogether } = props;
  const t = landingCopy(locale);
  const actions = [
    { id: 'campaign', title: t.campaign, tip: fill(t.campaignTip, counts), run: onCampaign, leaves: false },
    { id: 'sandbox', title: t.sandbox, tip: t.sandboxTip, run: onSandbox, leaves: true },
    { id: 'together', title: t.together, tip: t.togetherTip, run: onTogether, leaves: true },
  ];
  return (
    <section class="kinetic-landing" aria-labelledby="landing-title" lang={t.lang}>
      <div class="landing-hero">
        <div>
          <h2 id="landing-title">{t.title}</h2>
          <p>{t.lead}</p>
        </div>
        <LandingPreview locale={locale} />
      </div>
      <div class="landing-actions">
        {next && (
          <button
            type="button"
            class="primary landing-continue"
            data-landing="continue"
            disabled={busy || (locked && next.kind !== 'here')}
            onClick={onContinue}
          >
            {continueLabel(t, next)}
          </button>
        )}
        {actions.map((action) => (
          <button
            type="button"
            class="landing-action"
            data-landing={action.id}
            key={action.id}
            disabled={busy || (locked && action.leaves)}
            onClick={action.run}
          >
            <strong>{action.title}</strong>
            <span>{action.tip}</span>
          </button>
        ))}
      </div>
      <details class="landing-how">
        <summary>{t.howTitle}</summary>
        <ol>
          {t.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>
    </section>
  );
}

const counts = { missions: expectedLength(CURATED_CAMPAIGN), chapters: CAMPAIGN_CHAPTERS.length };
