import type { EditorState } from './state.ts';

type Controls = { canControl: boolean; reset: () => void };
type Attempt = {
  level: number;
  progress: number[];
  controls: Controls;
  timer?: ReturnType<typeof setTimeout>;
  sent: boolean;
};
const attempts = new WeakMap<EditorState, Attempt>();

// Keep the final goal evidence after reset, but never reset a win or a manual pause.
export function attemptReturn(s: EditorState, controls: Controls, enabled: boolean) {
  let attempt = attempts.get(s);
  if (!s.connected || !enabled || attempt?.level !== s.level || !['timeout', 'edit'].includes(s.phase)) {
    clearTimeout(attempt?.timer);
    attempts.delete(s);
    attempt = undefined;
  }
  if (s.connected && enabled && s.phase === 'timeout') {
    if (!attempt) {
      attempt = { level: s.level, progress: [...s.goalProgress], controls, sent: false };
      attempts.set(s, attempt);
    }
    attempt.controls = controls;
    if (controls.canControl && !attempt.sent && attempt.timer === undefined) {
      const current = attempt;
      current.timer = setTimeout(() => {
        current.timer = undefined;
        if (attempts.get(s) !== current || !s.connected || s.phase !== 'timeout' || s.level !== current.level ||
          !current.controls.canControl || current.sent) return;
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
