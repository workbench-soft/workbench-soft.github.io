import { finishHandoff, onCurrentSocket } from './room-handoff.ts';
import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';
import { applyState } from './room-state.ts';
import { acceptRoomSnapshot } from './room-revision-ui.ts';
import { rememberRoom } from './room-resume.ts';
import { syncOutbox, receiveEditResult, receiveResumeReceipts } from './outbox-ui.ts';
import { syncRunOutbox, receiveRunResult } from './run-outbox-ui.ts';
import { applyRoomEvent } from './connection-events.ts';
import { applyRunEvent } from './run-control-events.ts';
import { runSnapshotFollows } from './run-control-state.ts';
import { receiveInspection } from './inspection-events.ts';
import { receiveReplay } from './replay-capture.ts';
import { observeRunStream } from './run-stream-ui.ts';
import { rememberRound, roundFollows } from './run-frame-filter.ts';
import { noticeDenial } from './room-policy-state.ts';
import { receiveMode } from './mode-client.ts';
import { receiveSnapshotMessage } from './room-snapshot-actions.ts';
import { receiveMemberUpdate } from './room-member-update.ts';
import { inMissionOrder } from './mission-data-gate.ts';

export function receiveRoomMessage(s: EditorState, msg: Incoming, socket: WebSocket) {
  inMissionOrder(socket, msg.t === 'state' ? msg.level : undefined, () =>
    onCurrentSocket(s, socket, () => handleRoomMessage(s, msg, socket)),
  );
}

function handleRoomMessage(s: EditorState, msg: Incoming, socket: WebSocket) {
  if (receiveReplay(s, msg, socket)) return;
  if (receiveMode(s, msg as unknown as Record<string, unknown>, socket)) return;
  noticeDenial(msg);
  if (msg.t === 'policy-ack' || msg.t === 'policy-reject' || msg.t === 'policy-denied') return;
  if (receiveSnapshotMessage(s, msg) || receiveMemberUpdate(s, msg)) {
    s.invalidate();
    return;
  }
  if (msg.t === 'inspection' || msg.t === 'inspection-error') {
    receiveInspection(s, msg);
    return;
  }
  if (msg.t === 'state') {
    if (!roundFollows(s, msg) || !runSnapshotFollows(s, msg)) return;
    if (!acceptRoomSnapshot(s, msg)) return;
    s.retry = 0;
    if (!s.connected) rememberRoom(s.room);
    applyState(s, msg);
    finishHandoff(s);
    rememberRound(s, msg);
    syncOutbox(s, socket);
    syncRunOutbox(s, socket);
  } else if (msg.t === 'edit-ack' || msg.t === 'edit-reject') receiveEditResult(s, msg);
  else if (msg.t === 'receipts') receiveResumeReceipts(s, msg);
  else if (msg.t === 'run-ack' || msg.t === 'run-reject') receiveRunResult(s, msg);
  else if (msg.t === 'run-state') {
    if (!applyRunEvent(s, msg)) return;
  } else applyRoomEvent(s, msg);
  if (msg.t === 'state' || msg.t === 'run-state' || msg.t === 'frame') observeRunStream(s, socket);
  s.invalidate();
}
