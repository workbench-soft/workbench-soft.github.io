import { h, render } from 'preact';
import { RunOutcome } from '../components/kinetic/RunOutcome.tsx';
import type { EditorState } from './state.ts';
import { runOutcomeCopy } from './run-outcome-copy.ts';
import { runOutcomeModel, type RetryState } from './run-outcome-model.ts';
import { cancelAttemptReturn, dismissAttemptDetails } from './attempt-return.ts';
import { runOutcomeContext, openHint } from './run-outcome-context.ts';

export { openHint } from './run-outcome-context.ts';

type Controls = { canControl: boolean; reset: () => void; play: () => void };
type Retry = { state: RetryState; playing?: boolean; timer?: ReturnType<typeof setTimeout> };
const retries = new WeakMap<EditorState, Retry>();
const rendered = new WeakMap<EditorState, string>();
const RETRY_LIMIT_MS = 10_000;

function retryOf(s: EditorState) {
  let retry = retries.get(s);
  if (!retry) retries.set(s, (retry = { state: 'idle' }));
  return retry;
}

function settle(s: EditorState, retry: Retry, state: RetryState, controls: Controls) {
  clearTimeout(retry.timer);
  retry.state = state;
  retry.timer = undefined;
  updateRunOutcome(s, controls);
}

// A Retry the person asked for finishes by itself: reset, then run once the edit phase returns.
function advanceRetry(s: EditorState, retry: Retry, controls: Controls) {
  if (retry.state === 'retrying' && s.phase === 'edit' && !retry.playing) {
    // Guard re-entry: play() can update the transport synchronously in local projects.
    retry.playing = true;
    try {
      controls.play();
    } finally {
      retry.playing = false;
    }
  }
  if (retry.state === 'retrying' && s.phase === 'running') settle(s, retry, 'idle', controls);
  // The reset reply arrives later, so feedback clears only once a new run starts.
  if ((retry.state === 'fixed' || retry.state === 'failed') && s.phase === 'running')
    settle(s, retry, 'idle', controls);
}

export function updateRunOutcome(s: EditorState, controls: Controls) {
  const retry = retryOf(s);
  advanceRetry(s, retry, controls);
  const { mission, attempt, progress, phase, reason, unmet } = runOutcomeContext(s, controls);
  const model = runOutcomeModel({
    connected: s.connected,
    phase: attempt?.dismissed && s.phase === 'edit' ? 'edit' : phase,
    canControl: controls.canControl,
    done: progress.length,
    total: mission?.goals.length ?? 0,
    hasHint: typeof document !== 'undefined' && !!document.getElementById('mission-hint'),
    retry: retry.state,
  });
  const key = JSON.stringify([s.level, model ?? null, unmet, s.phase, reason]);
  const mount = document.getElementById('run-outcome-panel');
  if (!mount || rendered.get(s) === key) return;
  rendered.set(s, key);
  render(
    h(RunOutcome, {
      model,
      mission: !!mission,
      copy: runOutcomeCopy(),
      unmet,
      reason,
      editing: s.phase === 'edit',
      onFix: () => {
        cancelAttemptReturn(s);
        if (s.phase !== 'edit') controls.reset();
        else dismissAttemptDetails(s);
        s.board.focus({ preventScroll: true });
        settle(s, retry, 'fixed', controls);
        retry.timer = setTimeout(() => retry.state === 'fixed' && settle(s, retry, 'idle', controls), 6_000);
      },
      onRetry: () => {
        cancelAttemptReturn(s);
        if (s.phase === 'edit') {
          controls.play();
          return;
        }
        clearTimeout(retry.timer);
        retry.state = 'retrying';
        retry.timer = setTimeout(() => {
          if (retry.state === 'retrying') settle(s, retry, 'failed', controls);
        }, RETRY_LIMIT_MS);
        controls.reset();
        updateRunOutcome(s, controls);
      },
      onHint: openHint,
    }),
    mount,
  );
}
