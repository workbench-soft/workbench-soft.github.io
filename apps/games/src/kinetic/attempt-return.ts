import type { EditorState } from './state.ts';
import type { DeliveryCheck } from '../shared/machine-delivery-checks.ts';
import { currentDeliveryChecks } from './delivery-check-state.ts';

type Controls = { canControl: boolean; reset: () => void };
type Attempt = {
  level: number;
  deliveryChecks: readonly DeliveryCheck[];
  progress: number[];
  controls: Controls;
  timer?: ReturnType<typeof setTimeout>;
  sent: boolean;
  reason?: string;
  dismissed?: boolean;
};
const attempts = new WeakMap<EditorState, Attempt>();

// Keep the final goal evidence after reset, but never reset a win or a manual pause.
export function attemptReturn(s: EditorState, controls: Controls, enabled: boolean, reason?: string) {
  let attempt = attempts.get(s);
  const terminal = s.phase === 'timeout' || (s.phase === 'paused' && !!reason);
  if (!s.connected || !enabled || attempt?.level !== s.level || (!terminal && s.phase !== 'edit')) {
    clearTimeout(attempt?.timer);
    attempts.delete(s);
    attempt = undefined;
  }
  if (s.connected && enabled && terminal) {
    if (!attempt) {
      attempt = {
        level: s.level,
        progress: [...s.goalProgress],
        deliveryChecks: [...currentDeliveryChecks(s)],
        controls,
        sent: false,
        reason,
      };
      attempts.set(s, attempt);
    }
    attempt.controls = controls;
    if (controls.canControl && !attempt.sent && attempt.timer === undefined) {
      const current = attempt;
      current.timer = setTimeout(() => {
        current.timer = undefined;
        const stillEnded = s.phase === 'timeout' || (s.phase === 'paused' && !!current.reason);
        if (
          attempts.get(s) !== current ||
          !s.connected ||
          !stillEnded ||
          s.level !== current.level ||
          !current.controls.canControl ||
          current.sent
        )
          return;
        current.sent = true;
        current.controls.reset();
      }, 1400);
    }
  }
  return attempt;
}

export function cancelAttemptReturn(s: EditorState) {
  const attempt = attempts.get(s);
  if (!attempt) return;
  clearTimeout(attempt.timer);
  attempt.timer = undefined;
  attempt.sent = true;
}

export function dismissAttemptDetails(s: EditorState) {
  const attempt = attempts.get(s);
  if (attempt) attempt.dismissed = true;
}
