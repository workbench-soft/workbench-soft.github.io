import type { EditorState } from './state.ts';
import { parseInspectionFrame, inspectionError } from './inspection-parse.ts';
import { inspectionState, acceptInspection } from './inspection-state.ts';

export function receiveInspection(s: EditorState, value: unknown) {
  const frame = parseInspectionFrame(value);
  if (frame) return acceptInspection(s, frame);
  const error = inspectionError(value),
    state = inspectionState(s);
  if (error && error.requestId === state.requestId) {
    state.message = error.message;
    state.notify?.();
    return true;
  }
  return false;
}
