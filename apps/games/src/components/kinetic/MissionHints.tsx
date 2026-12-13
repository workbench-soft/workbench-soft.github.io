import { curatedMission } from '../../shared/machine-curated-campaign.ts';
import { useMemo } from 'preact/hooks';
import { useCampaignHints } from '../../kinetic/campaign-hint-ui.ts';
import { walledCopy } from '../../kinetic/walled-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { missionCopy } from './mission-copy.ts';
import { campaignMissionText } from '../../kinetic/mission-campaign-text.ts';

type Props = { level: number; fallback?: string };
export function MissionHints({ level, fallback }: Props) {
  const mission = curatedMission(level);
  const ladder = useMemo(
    () => (mission && walledCopy(mission.title)?.hints) ?? (mission && campaignMissionText(mission).hints),
    [mission],
  );
  const hints = useCampaignHints(level, ladder);
  const shown = hints.hints.length;
  const t = missionCopy();
  if (!mission)
    return fallback ? (
      <details id="mission-hint" lang={t.lang}>
        <summary>{t.needHint}</summary>
        <p id="hint-copy">{fallback}</p>
      </details>
    ) : null;
  return (
    <details id="mission-hint" lang={t.lang}>
      <summary>{fill(t.hints, { shown })}</summary>
      {shown === 0 && <p>{t.hintIntro}</p>}
      <ol id="hint-copy">
        {hints.hints.map((hint) => (
          <li key={hint}>{hint}</li>
        ))}
      </ol>
      {shown < 3 && (
        <button type="button" onClick={hints.reveal} disabled={hints.loading}>
          {hints.loading
            ? t.loadingHint
            : hints.error
              ? t.retryHint
              : shown === 2
                ? t.revealConstruction
                : shown === 1
                  ? t.revealDirection
                  : t.revealConcept}
        </button>
      )}
      <output aria-live="polite">{hints.error || hints.status}</output>
    </details>
  );
}
