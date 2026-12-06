import { useEffect, useRef } from 'react';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { previewPoint, type PickerPoint } from './color-correction-picker-point';

export function CorrectionPickerImage({
  source,
  point,
  label,
  sample,
}: {
  source: ColorScopeInput;
  point: PickerPoint;
  label: string;
  sample: (point: PickerPoint | null) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.putImageData(new ImageData(new Uint8ClampedArray(source.pixels), source.width, source.height), 0, 0);
  }, [source]);
  return (
    <button
      type="button"
      aria-label={label}
      style={{ padding: 4, display: 'grid', justifyItems: 'center', cursor: 'crosshair', minWidth: 0 }}
      onClick={(event) => {
        if (event.detail === 0) sample(point);
        else if (canvas.current)
          sample(
            previewPoint(
              canvas.current.getBoundingClientRect(),
              source.width,
              source.height,
              event.clientX,
              event.clientY,
            ),
          );
      }}
    >
      <canvas
        ref={canvas}
        width={source.width}
        height={source.height}
        aria-hidden="true"
        style={{ maxWidth: '100%', maxHeight: '30vh', width: 'auto', height: 'auto', display: 'block' }}
      />
    </button>
  );
}
