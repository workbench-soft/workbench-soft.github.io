import { curatedMission } from '../../shared/machine-curated-campaign.ts';
import { useCampaignHints } from '../../kinetic/campaign-hint-ui.ts';

type Props = { level: number; fallback?: string };
export function MissionHints({ level, fallback }: Props) {
  const mission = curatedMission(level);
  const hints = useCampaignHints(level, mission?.hints);
  const shown = hints.hints.length;
  if (!mission)
    return fallback ? (
      <details id="mission-hint">
        <summary>Need a hint?</summary>
        <p id="hint-copy">{fallback}</p>
      </details>
    ) : null;
  return (
    <details id="mission-hint">
      <summary>Hints · {shown} / 3 revealed</summary>
      {shown === 0 && <p>Reveal one hint at a time. The final hint explains the construction.</p>}
      <ol id="hint-copy">
        {hints.hints.map((hint) => (
          <li key={hint}>{hint}</li>
        ))}
      </ol>
      {shown < 3 && (
        <button type="button" onClick={hints.reveal} disabled={hints.loading}>
          {hints.loading
            ? 'Loading construction hint…'
            : hints.error
              ? 'Retry construction hint'
              : shown === 2
                ? 'Reveal construction hint'
                : shown === 1
                  ? 'Reveal direction hint'
                  : 'Reveal concept hint'}
        </button>
      )}
      <output aria-live="polite">{hints.error || hints.status}</output>
    </details>
  );
}
