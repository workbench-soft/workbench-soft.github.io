import type { MachinePhase } from '../shared/machine-phase.ts';
import { libraryEntryCopy } from './library-entry-copy.ts';
import { runOutcomeEn, runOutcomeWest } from './run-outcome-copy-west.ts';
import { runOutcomeEast } from './run-outcome-copy-east.ts';

export type RetryState = 'idle' | 'retrying' | 'failed' | 'fixed';
type Input = {
  connected: boolean;
  phase: MachinePhase;
  canControl: boolean;
  done: number;
  total: number;
  hasHint: boolean;
  retry: RetryState;
};

export function runOutcomeCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  const copy =
    lang === 'en' ? runOutcomeEn : lang in runOutcomeWest ? runOutcomeWest[lang as 'ru'] : runOutcomeEast[lang as 'zh'];
  return { lang, ...copy };
}

// Explains the stopped state and offers Fix / Retry / Hint without guessing at physics.
export function runOutcomeModel(input: Input) {
  const status =
    input.retry === 'retrying'
      ? 'retrying'
      : input.retry === 'failed'
        ? 'retryFailed'
        : input.retry === 'fixed'
          ? 'fixed'
          : '';
  if (input.connected && input.phase === 'timeout')
    return {
      kind: 'timeout' as const,
      done: Math.min(input.done, input.total),
      total: input.total,
      actions: input.canControl && input.retry !== 'retrying',
      hint: input.hasHint,
      viewer: !input.canControl,
      status,
    };
  if (input.connected && input.phase === 'paused') return { kind: 'paused' as const, status };
  if (status) return { kind: 'status' as const, status };
  return undefined;
}

export type RunOutcome = NonNullable<ReturnType<typeof runOutcomeModel>>;
