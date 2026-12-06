import type { ReactNode } from 'react';
import type { CorrectionCopy } from './color-correction-copy';

export function CorrectionGroup({
  label,
  copy,
  children,
  reset,
  open = false,
}: {
  label: string;
  copy: CorrectionCopy;
  children: ReactNode;
  reset?: () => void;
  open?: boolean;
}) {
  return (
    <details open={open || undefined} style={{ border: '1px solid var(--rule)', borderRadius: 8, padding: 10 }}>
      <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{label}</summary>
      <div style={{ display: 'grid', gap: 8, paddingTop: 8 }}>{children}</div>
      {reset && (
        <button type="button" aria-label={copy.resetGroup + ': ' + label} onClick={reset}>
          {copy.resetGroup}
        </button>
      )}
    </details>
  );
}
