import type { ScopeResult } from './color-correction-scope-job';
import type { CorrectionCopy } from './color-correction-copy';
import type { ScopeCopy } from './color-correction-scope-copy';
import { CorrectionScopeGraphs } from './CorrectionScopeGraphs';
import { scopeFraction } from './color-correction-scope-metrics';

export function CorrectionScopeResults({
  result,
  copy,
  labels,
  locale,
}: {
  result: ScopeResult;
  copy: CorrectionCopy;
  labels: ScopeCopy;
  locale?: string;
}) {
  if (!result.coveredPixels) return <p role="status">{labels.empty}</p>;
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 });
  const clipping = [
    ['black', 'blackClip'],
    ['white', 'whiteClip'],
    ['channelLow', 'channelLow'],
    ['channelHigh', 'channelHigh'],
  ] as const;
  return (
    <div style={{ display: 'grid', gap: 10, minWidth: 0 }}>
      <CorrectionScopeGraphs result={result} copy={copy} labels={labels} />
      <section aria-label={labels.clipping}>
        <strong>{labels.clipping}</strong>
        {clipping.some(([key]) => result.clipping[key] > 0) && <p role="status">{labels.clippingDetected}</p>}
        <dl style={{ margin: '4px 0', display: 'grid', gridTemplateColumns: '1fr auto', gap: 4 }}>
          {clipping.map(([key, label]) => (
            <div key={key} style={{ display: 'contents' }}>
              <dt>{labels[label]}</dt>
              <dd style={{ margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                {percent.format(scopeFraction(result.clipping[key], result.coveredPixels))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
