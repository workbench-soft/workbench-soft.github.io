import { useMemo, useState } from 'react';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { CorrectionCopy } from './color-correction-copy';
import type { ScopeCopy } from './color-correction-scope-copy';
import type { ScopeView } from './color-correction-scope-job';
import { fullScopeAvailable, type FullScopeSource } from './color-correction-full-scope-request';
import { FullScopeMeasurement, LiveScopeMeasurement } from './CorrectionScopeMeasurement';

type Props = {
  source: ColorScopeInput;
  current: ScopeView;
  comparison: ScopeView;
  copy: CorrectionCopy;
  labels: ScopeCopy;
  locale?: string;
  fullScope?: FullScopeSource;
};

function ScopeContent({ source, current, comparison, copy, labels, locale, fullScope }: Props) {
  const [side, setSide] = useState<'before' | 'after'>('after');
  const selected = side === 'before' ? comparison : current;
  const view = useMemo(
    () => ({ settings: selected.settings, enabled: selected.enabled }),
    [selected.settings, selected.enabled],
  );
  const [requested, setRequested] = useState<{
    source: FullScopeSource;
    view: ScopeView;
    draft: ScopeView;
    side: 'before' | 'after';
  }>();
  const available = fullScopeAvailable(fullScope);
  const request =
    available &&
    requested?.source === fullScope &&
    requested.view === view &&
    requested.side === side &&
    requested.draft.settings === current.settings &&
    requested.draft.enabled === current.enabled
      ? requested
      : undefined;
  // Retire the intent as well as the result; restoring a capability cannot restart old work.
  if (requested && !request) setRequested(undefined);
  return (
    <div style={{ display: 'grid', gap: 8, paddingTop: 8 }}>
      <p className="guide">{request ? labels.fullSource : labels.scopeSource}</p>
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
      {available && (
        <>
          <p className="guide">{labels.fullGuide}</p>
          <button
            type="button"
            onClick={() => setRequested(request ? undefined : { source: fullScope, view, draft: current, side })}
          >
            {request ? labels.fullBack : labels.fullMeasure}
          </button>
        </>
      )}
      {request ? (
        <FullScopeMeasurement source={request.source} view={view} copy={copy} labels={labels} locale={locale} />
      ) : (
        <LiveScopeMeasurement source={source} view={view} copy={copy} labels={labels} locale={locale} />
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
