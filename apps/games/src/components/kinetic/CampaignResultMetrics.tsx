import { PARTS, type Kind } from '../../shared/machine.ts';
import type { CampaignResult } from '../../kinetic/campaign-notebook-result.ts';
import { campaignRunCopy } from './campaign-run-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

export function CampaignResultMetrics({ result }: { result: CampaignResult }) {
  const t = campaignRunCopy();
  return (
    <section aria-label={t.bestResult}>
      <p>{fill(t.bestRun, { s: (result.elapsedMs / 1000).toFixed(1) })}</p>
      {result.parts ? (
        <ul>
          {Object.entries(result.inventory).map(([kind, count]) => (
            <li key={kind}>
              {PARTS[kind as Kind].name}: {count}
            </li>
          ))}
        </ul>
      ) : (
        <p>{t.noParts}</p>
      )}
      <p>{t.personal}</p>
    </section>
  );
}
