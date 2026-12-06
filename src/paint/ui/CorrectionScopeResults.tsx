import type { ScopeResult } from './color-correction-scope-job';
import type { CorrectionCopy } from './color-correction-copy';
import type { ScopeCopy } from './color-correction-scope-copy';
import { CorrectionScopePlot } from './CorrectionScopePlot';
import { scopeColors } from './color-correction-scope-plot';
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
  const axis = '0–255';
  const position = '255 ↑ 0 · ' + labels.position;
  const channels = ['red', 'green', 'blue'] as const;
  return (
    <div style={{ display: 'grid', gap: 10, minWidth: 0 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
        <CorrectionScopePlot data={result.histograms.luma} kind="histogram" color={scopeColors.luma} label={copy.luminance + ' (Y′) · ' + labels.histogram} axis={axis} />
        {channels.map((channel) => (
          <CorrectionScopePlot key={channel} data={result.histograms[channel]} kind="histogram" color={scopeColors[channel]} label={copy[channel] + ' · ' + labels.histogram} axis={axis} />
        ))}
      </div>
      <CorrectionScopePlot data={result.waveform} kind="waveform" color={scopeColors.luma} label={labels.waveform} axis={position} />
      <section aria-label={labels.parade}>
        <strong>{labels.parade}</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 4 }}>
          {channels.map((channel) => (
            <CorrectionScopePlot key={channel} data={result.parade[channel]} kind="waveform" color={scopeColors[channel]} label={copy[channel] + ' · ' + labels.parade} axis="255 ↑ 0" />
          ))}
        </div>
        <small>{labels.position}</small>
      </section>
      <CorrectionScopePlot data={result.vectorscope} kind="vector" color={scopeColors.luma} label={labels.vectorscope} axis="Cb −0.5 → +0.5 · Cr +0.5 ↑ −0.5" />
      <section aria-label={labels.clipping}>
        <strong>{labels.clipping}</strong>
        <dl style={{ margin: '4px 0', display: 'grid', gridTemplateColumns: '1fr auto', gap: 4 }}>
          {([
            ['black', 'blackClip'],
            ['white', 'whiteClip'],
            ['channelLow', 'channelLow'],
            ['channelHigh', 'channelHigh'],
          ] as const).map(([key, label]) => (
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
