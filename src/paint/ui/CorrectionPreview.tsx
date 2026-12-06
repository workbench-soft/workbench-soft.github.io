import { useEffect, useRef, useState } from 'react';
import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { CorrectionCopy } from './color-correction-copy';
import { renderPanelPreview } from './color-correction-panel-model';
import { paintCorrectionPreview } from './color-correction-preview-paint';

export function CorrectionPreview({
  source,
  settings,
  copy,
}: {
  source: ColorScopeInput;
  settings: AdvancedCorrectionSettings;
  copy: CorrectionCopy;
}) {
  const [split, setSplit] = useState(0);
  const [error, setError] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cache = useRef<{
    settings: AdvancedCorrectionSettings;
    source: ColorScopeInput;
    pixels: Uint8ClampedArray;
  } | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!canvas.current) return;
      try {
        if (cache.current?.settings !== settings || cache.current.source !== source) {
          const reuse = cache.current?.pixels.length === source.pixels.length ? cache.current.pixels : undefined;
          cache.current = { settings, source, pixels: renderPanelPreview(source, settings, reuse) };
        }
        paintCorrectionPreview(canvas.current, source, cache.current.pixels, split);
        setError(false);
      } catch {
        setError(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [source, settings, split]);
  return (
    <section aria-label={copy.preview} style={{ display: 'grid', gap: 8, minWidth: 0, alignContent: 'start' }}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={copy.preview + ': ' + copy.before + ' / ' + copy.after}
        style={{ width: '100%', maxHeight: '40vh', objectFit: 'contain', background: '#202020', borderRadius: 8 }}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" aria-pressed={split === 100} onClick={() => setSplit(100)}>
          {copy.before}
        </button>
        <button type="button" aria-pressed={split === 0} onClick={() => setSplit(0)}>
          {copy.after}
        </button>
      </div>
      <label>
        {copy.split}
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(event.currentTarget.valueAsNumber)}
          style={{ width: '100%' }}
        />
      </label>
      {error && <p role="alert">{copy.previewError}</p>}
    </section>
  );
}
