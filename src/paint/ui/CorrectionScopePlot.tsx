import { useEffect, useRef } from 'react';
import { scopeBins, scopeColumns, vectorBins } from '../engine/color-correction-scope-types';
import { paintDensity, paintHistogram, type ScopeColor } from './color-correction-scope-plot';
import { scopePercentiles } from './color-correction-scope-metrics';

export function CorrectionScopePlot({
  data,
  label,
  kind,
  color,
  axis,
}: {
  data: Float64Array;
  label: string;
  kind: 'histogram' | 'waveform' | 'vector';
  color: ScopeColor;
  axis: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const width = kind === 'histogram' ? scopeBins : kind === 'vector' ? vectorBins : scopeColumns;
  const height = kind === 'vector' ? vectorBins : kind === 'waveform' ? scopeBins : 96;
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    if (kind === 'histogram') paintHistogram(ctx, data, color);
    else paintDensity(ctx, data, color, kind === 'vector');
  }, [data, kind, color]);
  return (
    <figure aria-label={label} style={{ margin: 0, minWidth: 0, display: 'grid', gap: 3 }}>
      <figcaption style={{ fontWeight: 600 }}>{label}</figcaption>
      <canvas
        ref={canvas}
        width={width}
        height={height}
        role="img"
        aria-label={label}
        style={{
          display: 'block',
          width: '100%',
          height: kind === 'vector' ? 'auto' : 96,
          background: '#171717',
          borderRadius: 4,
          maxWidth: kind === 'vector' ? 192 : undefined,
        }}
      />
      <small>{axis}</small>
      {kind === 'histogram' && <small>P05 / P50 / P95: {scopePercentiles(data).join(' / ')}</small>}
    </figure>
  );
}
