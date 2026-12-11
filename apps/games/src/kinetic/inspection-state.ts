import type { InspectionFrame } from '../shared/machine-inspection-protocol.ts';
import type { EditorState } from './state.ts';
import { runClient } from './run-control-state.ts';
import { inspectionCopy } from './inspection-copy.ts';

export type InspectionState = {
  enabled: boolean;
  overlay: boolean;
  supported: boolean;
  requestId?: string;
  partId?: string;
  socket?: WebSocket;
  frame?: InspectionFrame;
  message?: string;
  notify?: () => void;
  watching?: boolean;
};
const states = new WeakMap<object, InspectionState>();
export function inspectionState(s: object) {
  let state = states.get(s);
  if (!state) states.set(s, (state = { enabled: false, overlay: true, supported: false }));
  return state;
}
export function currentInspection(s: EditorState) {
  const state = inspectionState(s),
    frame = state.frame,
    view = runClient(s).view;
  if (!state.enabled || !s.connected || !frame || !view || frame.observation?.id !== s.selected) return;
  if (
    frame.rev !== s.revision?.rev ||
    frame.runControl.runId !== view.runId ||
    frame.runControl.controlRev !== view.controlRev ||
    frame.runControl.tick > view.tick
  )
    return;
  return frame;
}
export function acceptInspection(s: EditorState, frame: InspectionFrame) {
  const state = inspectionState(s);
  if (
    !state.enabled ||
    frame.requestId !== state.requestId ||
    (frame.observation && frame.observation.id !== state.partId)
  )
    return false;
  const previous = state.frame?.runControl,
    next = frame.runControl;
  if (
    previous &&
    (next.controlRev < previous.controlRev ||
      (next.controlRev === previous.controlRev && (next.runId !== previous.runId || next.tick < previous.tick)))
  )
    return false;
  state.frame = frame;
  state.message = frame.observation ? undefined : inspectionCopy().partGone;
  state.notify?.();
  s.invalidate();
  return true;
}
