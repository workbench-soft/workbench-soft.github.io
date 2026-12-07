import { useMemo, useState } from 'react';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { CorrectionCopy } from './color-correction-copy';
import type { ScopeCopy } from './color-correction-scope-copy';
import type { ScopeView } from './color-correction-scope-job';
import { useCorrectionScopes } from './use-color-correction-scopes';
import { CorrectionScopeResults } from './CorrectionScopeResults';

type Props = {
  source: ColorScopeInput;
  current: ScopeView;
  comparison: ScopeView;
  copy: CorrectionCopy;
  labels: ScopeCopy;
  locale?: string;
};

function ScopeContent({ source, current, comparison, copy, labels, locale }: Props) {
  const [side, setSide] = useState<'before' | 'after'>('after');
  const selected = side === 'before' ? comparison : current;
  const view = useMemo(
    () => ({ settings: selected.settings, enabled: selected.enabled }),
    [selected.settings, selected.enabled],
  );
  const result = useCorrectionScopes(source, view);
  return (
    <div style={{ display: 'grid', gap: 8, paddingTop: 8 }}>
      <p className="guide">{labels.scopeSource}</p>
      <label>
        {labels.scopeView}
        <select
          aria-label={labels.scopeView}
          value={side}
          onChange={(event) => setSide(event.currentTarget.value === 'before' ? 'before' : 'after')}
        >
          <option value="before">{copy.before}</option>
          <option value="after">{copy.after}</option>
        </select>
      </label>
      {result === undefined ? (
        <p role="status">{labels.measuring}</p>
      ) : result === null ? (
        <p role="alert">{labels.unavailable}</p>
      ) : (
        <CorrectionScopeResults result={result} copy={copy} labels={labels} locale={locale} />
      )}
    </div>
  );
}

export function CorrectionScopes(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <details
      onToggle={(event) => setOpen(event.currentTarget.open)}
      style={{ border: '1px solid var(--rule)', borderRadius: 8, padding: 10 }}
    >
      <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{props.labels.scopes}</summary>
      {open && <ScopeContent {...props} />}
    </details>
  );
}
