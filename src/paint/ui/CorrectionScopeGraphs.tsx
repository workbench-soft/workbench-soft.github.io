import type { ScopeResult } from './color-correction-scope-job';
import type { CorrectionCopy } from './color-correction-copy';
import type { ScopeCopy } from './color-correction-scope-copy';
import { CorrectionScopePlot } from './CorrectionScopePlot';
import { scopeColors } from './color-correction-scope-plot';

export function CorrectionScopeGraphs({
  result,
  copy,
  labels,
}: {
  result: ScopeResult;
  copy: CorrectionCopy;
  labels: ScopeCopy;
}) {
  const channels = ['red', 'green', 'blue'] as const;
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
        <CorrectionScopePlot
          data={result.histograms.luma}
          kind="histogram"
          color={scopeColors.luma}
          label={copy.luminance + ' (Y′) · ' + labels.histogram}
          axis="0–255"
        />
        {channels.map((channel) => (
          <CorrectionScopePlot
            key={channel}
            data={result.histograms[channel]}
            kind="histogram"
            color={scopeColors[channel]}
            label={copy[channel] + ' · ' + labels.histogram}
            axis="0–255"
          />
        ))}
      </div>
      <CorrectionScopePlot
        data={result.waveform}
        kind="waveform"
        color={scopeColors.luma}
        label={labels.waveform}
        axis={'0 ↑ 255 · ' + labels.position}
      />
      <section aria-label={labels.parade}>
        <strong>{labels.parade}</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 4 }}>
          {channels.map((channel) => (
            <CorrectionScopePlot
              key={channel}
              data={result.parade[channel]}
              kind="waveform"
              color={scopeColors[channel]}
              label={copy[channel] + ' · ' + labels.parade}
              axis="0 ↑ 255"
            />
          ))}
        </div>
        <small>{labels.position}</small>
      </section>
      <CorrectionScopePlot
        data={result.vectorscope}
        kind="vector"
        color={scopeColors.luma}
        label={labels.vectorscope}
        axis="Cb −0.5 → +0.5 · Cr −0.5 ↑ +0.5"
      />
    </>
  );
}
