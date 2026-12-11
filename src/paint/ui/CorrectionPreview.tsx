import { useEffect, useRef, useState } from 'react';
import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { CorrectionCopy } from './color-correction-copy';
import { useCorrectionPreview } from './use-color-correction-preview';
import { paintCorrectionPreview } from './color-correction-preview-paint';

type PaintedFrame = {
  source: ColorScopeInput;
  before: Uint8ClampedArray;
  after: Uint8ClampedArray;
  split: number;
  failed: boolean;
};

export function CorrectionPreview({
  source,
  settings,
  enabled,
  comparison,
  copy,
}: {
  source: ColorScopeInput;
  settings: AdvancedCorrectionSettings;
  enabled: boolean;
  comparison: { settings: AdvancedCorrectionSettings; enabled: boolean };
  copy: CorrectionCopy;
}) {
  const [splitState, setSplitState] = useState({ comparison, value: 0 });
  const split = splitState.comparison === comparison ? splitState.value : 0;
  const setSplit = (value: number) => setSplitState({ comparison, value });
  const [painted, setPainted] = useState<PaintedFrame>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useCorrectionPreview(source, comparison, { settings, enabled });
  const before = frames.before.pixels;
  const after = frames.after.pixels;
  // A worker reply is not yet visible: the canvas is painted on the next animation frame.
  const current =
    painted?.source === source && painted.before === before && painted.after === after && painted.split === split;
  const failed = (split > 0 && frames.beforeError) || (split < 100 && frames.afterError) || (current && painted.failed);
  const updating = !failed && (!current || (split > 0 && !frames.before.ready) || (split < 100 && !frames.after.ready));
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!canvas.current) return;
      try {
        paintCorrectionPreview(canvas.current, source, before, after, split);
        setPainted({ source, before, after, split, failed: false });
      } catch {
        setPainted({ source, before, after, split, failed: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [source, before, after, split]);
  return (
    <section aria-label={copy.preview} style={{ display: 'grid', gap: 8, minWidth: 0, alignContent: 'start' }}>
      <canvas
        ref={canvas}
        role="img"
        aria-busy={updating}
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
      {updating && <p role="status">{copy.previewWorking}</p>}
      {failed && <p role="alert">{copy.previewError}</p>}
    </section>
  );
}
