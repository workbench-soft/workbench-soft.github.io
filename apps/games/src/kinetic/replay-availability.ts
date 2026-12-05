import { useEffect, useState } from 'preact/hooks';
import type { EditorState } from './state.ts';
import { replayCaptureReason } from './replay-capture.ts';

type Listener = (reason: string) => void;
const listeners = new WeakMap<EditorState, Set<Listener>>(),
  reasons = new WeakMap<EditorState, string>();
export function publishReplayAvailability(state: EditorState) {
  const reason = replayCaptureReason(state);
  if (reasons.get(state) !== reason) {
    reasons.set(state, reason);
    for (const listener of listeners.get(state) ?? []) listener(reason);
  }
  return reason;
}
export function useReplayAvailability(state: EditorState) {
  const [reason, setReason] = useState(() => replayCaptureReason(state));
  useEffect(() => {
    const set = listeners.get(state) ?? new Set<Listener>();
    listeners.set(state, set);
    set.add(setReason);
    setReason(replayCaptureReason(state));
    return () => {
      set.delete(setReason);
    };
  }, [state]);
  return reason;
}
