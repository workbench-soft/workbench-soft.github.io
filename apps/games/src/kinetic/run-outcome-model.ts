import type { MachinePhase } from '../shared/machine-phase.ts';
import { defineCopy } from './i18n/define.ts';
import { runOutcomeEn, runOutcomeWest } from './i18n/run-outcome-west.ts';
import { runOutcomeEast } from './i18n/run-outcome-east.ts';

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

export const runOutcomeCopy = defineCopy('run-outcome', runOutcomeEn, { ...runOutcomeWest, ...runOutcomeEast });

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
