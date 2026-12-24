import type { runOutcomeCopy } from '../../kinetic/run-outcome-copy.ts';
import type { RunOutcome as Model } from '../../kinetic/run-outcome-model.ts';
import { MissionAttemptStatus } from './MissionAttemptStatus.tsx';

type Props = {
  model: Model | undefined;
  copy: ReturnType<typeof runOutcomeCopy>;
  mission?: boolean;
  unmet?: readonly { index: number; label: string }[];
  reason?: string;
  editing?: boolean;
  onFix: () => void;
  onRetry: () => void;
  onHint: () => void;
};

const statusText = (copy: Props['copy'], status: string) =>
  status === 'retrying'
    ? copy.retrying
    : status === 'retryFailed'
      ? copy.retryFailed
      : status === 'fixed'
        ? copy.fixed
        : '';

export function RunOutcome({ model, copy, mission, unmet, reason, editing, onFix, onRetry, onHint }: Props) {
  const status = model ? statusText(copy, model.status) : '';
  return (
    <div class="run-outcome-wrap">
      {model?.kind === 'timeout' && (
        <section class="run-outcome" lang={copy.lang} aria-labelledby="run-outcome-title">
          {mission || reason ? (
            <MissionAttemptStatus won={false} id="run-outcome-title" />
          ) : (
            <h2 id="run-outcome-title">{copy.title}</h2>
          )}
          <p>{reason ?? copy.body}</p>
          {model.total > 0 && (
            <p class="run-outcome-progress">
              {copy.progress.replace('{done}', String(model.done)).replace('{total}', String(model.total))}
            </p>
          )}
          {!!unmet?.length && (
            <ul>
              {unmet.map((goal) => (
                <li key={goal.index}>{goal.label}</li>
              ))}
            </ul>
          )}
          {editing && <p>{copy.fixed}</p>}
          {model.viewer ? (
            <p>{copy.viewer}</p>
          ) : (
            <div class="run-outcome-actions">
              <button type="button" class="primary" disabled={!model.actions} onClick={onFix}>
                {copy.fix}
              </button>
              <button type="button" disabled={!model.actions} onClick={onRetry}>
                {copy.retry}
              </button>
              {model.hint && (
                <button type="button" onClick={onHint}>
                  {copy.hint}
                </button>
              )}
            </div>
          )}
        </section>
      )}
      {model?.kind === 'paused' && (
        <p class="run-outcome-paused" lang={copy.lang}>
          {copy.paused}
        </p>
      )}
      <output class="run-outcome-status" lang={copy.lang} aria-live="polite" hidden={!status}>
        {status}
      </output>
    </div>
  );
}
