import { resultCopy } from '../../kinetic/result-copy.ts';

export function MissionAttemptStatus({ won, id }: { won: boolean; id?: string }) {
  const copy = resultCopy();
  return (
    <div class="mission-attempt" id={id} lang={copy.lang} data-result={won ? 'won' : 'failed'}>
      <span class="mission-attempt-icon" aria-hidden="true">
        {won ? '✦' : '×'}
      </span>
      {won ? copy.complete : copy.failTitle}
    </div>
  );
}
