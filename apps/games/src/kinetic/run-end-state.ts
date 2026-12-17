import type { EditorState } from './state.ts';
import { HAZARD_NOTICE, GATE_PREFIX } from '../shared/machine-terrain-failure-code.ts';

const ends = new WeakMap<EditorState, { level: number; runId?: string; code: string }>();

export function rememberRunEnd(s: EditorState, code: string | undefined) {
  if (
    !code ||
    !(code === 'run-settled' || code === 'run-fallen' || code === HAZARD_NOTICE || code.startsWith(GATE_PREFIX))
  )
    return;
  ends.set(s, { level: s.level, runId: s.runControl?.runId, code });
}

export function runEndReason(s: EditorState) {
  const end = ends.get(s);
  if (!end || s.phase !== 'paused' || end.level !== s.level || end.runId !== s.runControl?.runId) return;
  return end.code;
}

export function clearRunEnd(s: EditorState) {
  ends.delete(s);
}
