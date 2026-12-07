import { useEffect } from 'react';
import type { InpaintPreview } from './inpaint-dialog-types';

const style = {
  width: '100%',
  height: 'auto',
  maxHeight: '24vh',
  objectFit: 'contain',
  background: 'repeating-conic-gradient(#bbb 0% 25%, #eee 0% 50%) 50% / 12px 12px',
  borderRadius: 4,
} as const;

export function InpaintPreviewImages({ preview }: { preview: InpaintPreview }) {
  useEffect(() => {
    const form = document.getElementById('aiForm');
    if (document.activeElement === document.body || form?.contains(document.activeElement))
      document.getElementById('aiGenerate')?.focus({ preventScroll: true });
  }, []);
  return (
    <div id="aiPreview" className="export-sizes">
      {(['before', 'after'] as const).map((side) => (
        <div key={side}>
          <p className="guide" aria-hidden="true">
            {preview.labels[side]}
          </p>
          <img src={preview[side]} alt={preview.labels[side]} style={style} />
        </div>
      ))}
    </div>
  );
}
